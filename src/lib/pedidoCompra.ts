import { supabase } from './supabase'
import type { Database } from './database.types'
import type { Produto } from './almoxarifado'
import { normalizar } from './ponto'

export type PedidoCompra = Database['public']['Tables']['pedido_compra']['Row']
export type PedidoCompraInsert = Database['public']['Tables']['pedido_compra']['Insert']
export type PedidoCompraItem = Database['public']['Tables']['pedido_compra_item']['Row']

// ---------------------------------------------------------------------
// Extração de texto do PDF de Autorização de Fornecimento (AF/Nexus).
//
// Mesma técnica de src/lib/pdfNFe.ts e src/lib/pontoDiario.ts (sem libs
// externas, DecompressionStream + parsing manual de objetos/streams do
// PDF). Esse gerador (Nexus) não tem layout de coluna fixo entre
// documentos diferentes — a largura de cada coluna varia com o conteúdo
// (nome de produto mais longo empurra as colunas de número pra direita).
// Por isso as posições de coluna são lidas do próprio cabeçalho de cada
// página ("PRODUTO | CARDÁPIO PEDIA | QUANTIDADE | UN | PREÇO | TOTAL"),
// nunca chumbadas — diferente do COL_* fixo em pontoDiario.ts, que pode
// ser fixo porque o FACEPONTO sempre gera no mesmo layout.
// ---------------------------------------------------------------------

async function inflate(bytes: Uint8Array): Promise<Uint8Array> {
  const ds = new DecompressionStream('deflate')
  const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(ds)
  const buf = await new Response(stream).arrayBuffer()
  return new Uint8Array(buf)
}

interface ObjetoPdf {
  header: string
  streamRange: [number, number] | null
}

function extrairObjetos(texto: string): Map<number, ObjetoPdf> {
  const objs = new Map<number, ObjetoPdf>()
  const re = /(\d+)\s+\d+\s+obj([\s\S]*?)endobj/g
  let m: RegExpExecArray | null
  while ((m = re.exec(texto))) {
    const num = Number(m[1])
    const body = m[2]
    const bodyStart = m.index + (m[0].length - body.length - 'endobj'.length)
    const idxStreamRel = body.indexOf('stream')
    if (idxStreamRel < 0) {
      objs.set(num, { header: body, streamRange: null })
      continue
    }
    let streamStart = bodyStart + idxStreamRel + 'stream'.length
    while (texto[streamStart] === '\r' || texto[streamStart] === '\n') streamStart++
    const streamEndRel = body.indexOf('endstream', idxStreamRel)
    objs.set(num, { header: body.slice(0, idxStreamRel), streamRange: [streamStart, bodyStart + streamEndRel] })
  }
  return objs
}

function parseToUnicode(cmapText: string): Map<number, string> {
  const mapping = new Map<number, string>()
  for (const m of cmapText.matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) {
    for (const par of m[1].matchAll(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g)) {
      const src = parseInt(par[1], 16)
      const dstHex = par[2]
      let chars = ''
      for (let i = 0; i < dstHex.length; i += 4) chars += String.fromCharCode(parseInt(dstHex.slice(i, i + 4), 16))
      mapping.set(src, chars)
    }
  }
  for (const m of cmapText.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) {
    const entradaRe = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*(?:<([0-9A-Fa-f]+)>|\[((?:\s*<[0-9A-Fa-f]+>\s*)+)\])/g
    for (const par of m[1].matchAll(entradaRe)) {
      const lo = parseInt(par[1], 16)
      const hi = parseInt(par[2], 16)
      if (par[3] !== undefined) {
        const dstLo = parseInt(par[3], 16)
        for (let code = lo; code <= hi; code++) mapping.set(code, String.fromCharCode(dstLo + (code - lo)))
      } else if (par[4] !== undefined) {
        const destinos = [...par[4].matchAll(/<([0-9A-Fa-f]+)>/g)].map((d) => d[1])
        for (let i = 0; i < destinos.length && lo + i <= hi; i++) {
          const dstHex = destinos[i]
          let chars = ''
          for (let j = 0; j < dstHex.length; j += 4) chars += String.fromCharCode(parseInt(dstHex.slice(j, j + 4), 16))
          mapping.set(lo + i, chars)
        }
      }
    }
  }
  return mapping
}

interface Fragmento {
  x: number
  y: number
  texto: string
}

function renderizarPosicoes(content: string, cmap: Map<number, string>): Fragmento[] {
  const tokenRe = /(-?\d+\.?\d*)|(\((?:[^()\\]|\\.)*\))|(<[0-9A-Fa-f]+>)|(\[)|(\])|([A-Za-z*'"]+)/g
  let tx = 0
  let ty = 0
  let pendingNums: number[] = []
  const frags: Fragmento[] = []
  let m: RegExpExecArray | null
  while ((m = tokenRe.exec(content))) {
    if (m[1] !== undefined) {
      pendingNums.push(parseFloat(m[1]))
    } else if (m[3] !== undefined) {
      const hex = m[3].slice(1, -1)
      let s = ''
      for (let i = 0; i < hex.length; i += 4) s += cmap.get(parseInt(hex.slice(i, i + 4), 16)) ?? ''
      frags.push({ x: tx, y: ty, texto: s })
    } else if (m[6] !== undefined) {
      const op = m[6]
      if ((op === 'Td' || op === 'TD') && pendingNums.length >= 2) {
        tx += pendingNums[pendingNums.length - 2]
        ty += pendingNums[pendingNums.length - 1]
      } else if (op === 'Tm' && pendingNums.length >= 6) {
        tx = pendingNums[pendingNums.length - 2]
        ty = pendingNums[pendingNums.length - 1]
      } else if (op === 'BT') {
        tx = 0
        ty = 0
      }
      pendingNums = []
    }
  }
  return frags
}

interface Celula {
  x: number
  texto: string
}

interface LinhaBruta {
  y: number
  celulas: Celula[]
}

function agruparLinhas(frags: Fragmento[]): LinhaBruta[] {
  const chaves: number[] = []
  const porY = new Map<number, Celula[]>()
  for (const f of frags) {
    const ry = Math.round(f.y * 10) / 10
    let chave = chaves.find((k) => Math.abs(k - ry) <= 0.5)
    if (chave === undefined) {
      chave = ry
      chaves.push(chave)
    }
    if (!porY.has(chave)) porY.set(chave, [])
    porY.get(chave)!.push({ x: f.x, texto: f.texto })
  }
  return [...porY.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([y, celulas]) => ({ y, celulas: celulas.sort((a, b) => a.x - b.x) }))
}

async function extrairLinhas(arquivo: File): Promise<LinhaBruta[]> {
  const bytes = new Uint8Array(await arquivo.arrayBuffer())
  const texto = new TextDecoder('latin1').decode(bytes)
  const objs = extrairObjetos(texto)

  const decoded = new Map<number, string>()
  for (const [num, info] of objs) {
    if (!info.streamRange) continue
    let [s, e] = info.streamRange
    while (e > s && (bytes[e - 1] === 0x0d || bytes[e - 1] === 0x0a)) e--
    const raw = bytes.slice(s, e)
    let inflated: Uint8Array
    try {
      inflated = await inflate(raw)
    } catch {
      inflated = raw
    }
    decoded.set(num, new TextDecoder('latin1').decode(inflated))
  }

  const cmap = new Map<number, string>()
  const toUnicodeVistos = new Set<number>()
  for (const [, info] of objs) {
    if (!/\/Type\s*\/Font\b/.test(info.header)) continue
    const tu = /\/ToUnicode\s+(\d+)\s+0\s+R/.exec(info.header)
    if (!tu) continue
    const objToUnicode = Number(tu[1])
    if (toUnicodeVistos.has(objToUnicode)) continue
    toUnicodeVistos.add(objToUnicode)
    for (const [k, v] of parseToUnicode(decoded.get(objToUnicode) ?? '')) cmap.set(k, v)
  }

  const paginas: number[][] = []
  for (const [, info] of objs) {
    if (/\/Type\s*\/Page(?!s)/.test(info.header)) {
      const cm = /\/Contents\s*(\[[^\]]*\]|\d+\s+0\s+R)/.exec(info.header)
      if (cm) paginas.push([...cm[1].matchAll(/(\d+)\s+0\s+R/g)].map((rm) => Number(rm[1])))
    }
  }

  const linhas: LinhaBruta[] = []
  for (const pagina of paginas) {
    const content = pagina.map((n) => decoded.get(n) ?? '').join('\n')
    const frags = renderizarPosicoes(content, cmap)
    for (const l of agruparLinhas(frags)) linhas.push(l)
  }
  return linhas
}

function textoDaLinha(linha: LinhaBruta): string {
  return linha.celulas.map((c) => c.texto).join('')
}

// Acha o x da célula que começa um rótulo do cabeçalho (ex: "QUANTIDADE"),
// procurando a substring na concatenação das células com rastreio de qual
// célula originou cada caractere.
function xDoRotulo(celulas: Celula[], rotulo: string): number | null {
  let acc = ''
  const posicoes: number[] = []
  for (const c of celulas) {
    for (const ch of c.texto) {
      acc += ch
      posicoes.push(c.x)
    }
  }
  const idx = acc.indexOf(rotulo)
  return idx < 0 ? null : posicoes[idx]
}

function ehCabecalhoTabela(linha: LinhaBruta): boolean {
  const texto = textoDaLinha(linha)
  return texto.includes('PRODUTO') && texto.includes('QUANTIDADE')
}

export interface ItemPedidoExtraido {
  nome: string
  cardapioPedia: string
  qtdPedida: number
  unidadeMedida: string
  produtoId: string | null
}

export interface PedidoCompraExtraido {
  codigoAf: string | null
  numeroPedido: string | null
  titulo: string | null
  pedidoPor: string | null
  aprovadoPor: string | null
  geradoEm: string | null
  itens: ItemPedidoExtraido[]
}

// Numero no formato brasileiro ("1.491,00") -> number.
function paraNumero(texto: string): number {
  return Number(texto.replace(/\./g, '').replace(',', '.'))
}

const TOLERANCIA_COLUNA = 5

export async function extrairPedidoCompra(arquivo: File, produtos: Produto[]): Promise<PedidoCompraExtraido> {
  const linhas = await extrairLinhas(arquivo)
  const textoCompleto = linhas.map(textoDaLinha).join('\n')

  const af = /Autorização de fornecimento (AF-\S+)/.exec(textoCompleto)
  const pedido = /Pedido #(\d+)/.exec(textoCompleto)
  const pedidoPor = /Pedido por (.+)/.exec(textoCompleto)
  const aprovadoPor = /Aprovada por (.+)/.exec(textoCompleto)
  const geradoEmMatch = /Gerado em (\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})/.exec(textoCompleto)
  const geradoEm = geradoEmMatch
    ? `${geradoEmMatch[3]}-${geradoEmMatch[2]}-${geradoEmMatch[1]}T${geradoEmMatch[4]}:${geradoEmMatch[5]}:00`
    : null

  let titulo: string | null = null
  let colunas: { chave: 'nome' | 'cardapio' | 'quantidade' | 'un'; x: number }[] | null = null
  const itens: ItemPedidoExtraido[] = []

  for (let i = 0; i < linhas.length; i++) {
    const linha = linhas[i]
    if (ehCabecalhoTabela(linha)) {
      colunas = (
        [
          ['nome', xDoRotulo(linha.celulas, 'PRODUTO')],
          ['cardapio', xDoRotulo(linha.celulas, 'CARDÁPIO')],
          ['quantidade', xDoRotulo(linha.celulas, 'QUANTIDADE')],
          ['un', xDoRotulo(linha.celulas, 'UN')],
        ] as const
      )
        .filter((c): c is ['nome' | 'cardapio' | 'quantidade' | 'un', number] => c[1] !== null)
        .map(([chave, x]) => ({ chave, x }))
      if (!titulo && i > 0) titulo = textoDaLinha(linhas[i - 1]).trim()
      continue
    }
    if (!colunas) continue

    const texto = textoDaLinha(linha)
    if (texto.startsWith('Fornecedor') || texto.includes('Nexus') || texto.includes('about:blank')) continue
    if (!linha.celulas.some((c) => /\d/.test(c.texto))) continue

    const campos = { nome: '', cardapio: '', quantidade: '', un: '' }
    for (const cel of linha.celulas) {
      let melhor: 'nome' | 'cardapio' | 'quantidade' | 'un' = colunas[0].chave
      for (const { chave, x } of colunas) {
        if (cel.x + TOLERANCIA_COLUNA >= x) melhor = chave
      }
      campos[melhor] += cel.texto
    }
    if (!campos.quantidade.trim() || !campos.nome.trim()) continue

    itens.push({
      nome: campos.nome.trim(),
      cardapioPedia: campos.cardapio.trim() || 'digitado',
      qtdPedida: paraNumero(campos.quantidade.trim()),
      unidadeMedida: campos.un.trim(),
      produtoId: casarProdutoPorNome(campos.nome.trim(), produtos),
    })
  }

  if (itens.length === 0) {
    throw new Error('Não consegui reconhecer o formato desse PDF. Confira se é uma Autorização de Fornecimento (AF) do Nexus.')
  }

  return {
    codigoAf: af?.[1] ?? null,
    numeroPedido: pedido?.[1] ?? null,
    titulo,
    pedidoPor: pedidoPor?.[1]?.trim() ?? null,
    aprovadoPor: aprovadoPor?.[1]?.trim() ?? null,
    geradoEm,
    itens,
  }
}

function casarProdutoPorNome(nome: string, produtos: Produto[]): string | null {
  const nomeNorm = normalizar(nome)
  const direto = produtos.find((p) => normalizar(p.nome) === nomeNorm)
  if (direto) return direto.id

  const parcial = produtos.find((p) => {
    const pNorm = normalizar(p.nome)
    return nomeNorm.includes(pNorm) || pNorm.includes(nomeNorm)
  })
  return parcial?.id ?? null
}

// ---------- CRUD ----------

export async function listarPedidosCompra(unidadeId: string): Promise<PedidoCompra[]> {
  const { data, error } = await supabase
    .from('pedido_compra')
    .select('*')
    .eq('unidade_id', unidadeId)
    .order('gerado_em', { ascending: false })
    .limit(100)
  if (error) throw error
  return data ?? []
}

export async function listarItensPedido(pedidoId: string): Promise<PedidoCompraItem[]> {
  const { data, error } = await supabase.from('pedido_compra_item').select('*').eq('pedido_id', pedidoId)
  if (error) throw error
  return data ?? []
}

export async function criarPedidoCompra(
  dados: PedidoCompraInsert,
  itens: { nome: string; cardapioPedia: string; qtdPedida: number; unidadeMedida: string; produtoId: string | null }[],
): Promise<PedidoCompra> {
  const { data: pedido, error } = await supabase.from('pedido_compra').insert(dados).select().single()
  if (error) throw error

  const { error: erroItens } = await supabase.from('pedido_compra_item').insert(
    itens.map((i) => ({
      pedido_id: pedido.id,
      produto_id: i.produtoId,
      produto_nome: i.nome,
      cardapio_pedia: i.cardapioPedia,
      qtd_pedida: i.qtdPedida,
      unidade_medida: i.unidadeMedida || null,
    })),
  )
  if (erroItens) throw erroItens

  return pedido
}

export async function atualizarPedidoCompra(
  id: string,
  dados: { fornecedor?: string | null; notaFiscal?: string | null; status?: PedidoCompra['status']; obs?: string | null },
): Promise<void> {
  const { error } = await supabase
    .from('pedido_compra')
    .update({ fornecedor: dados.fornecedor, nota_fiscal: dados.notaFiscal, status: dados.status, obs: dados.obs })
    .eq('id', id)
  if (error) throw error
}

export async function excluirPedidoCompra(id: string): Promise<void> {
  const { error } = await supabase.from('pedido_compra').delete().eq('id', id)
  if (error) throw error
}
