import { useEffect, useRef, useState, type DragEvent } from 'react'
import { useAuth } from '../../auth/useAuth'
import { excluirAnexo, enviarAnexo, listarAnexos, urlAnexo, type Anexo } from '../../lib/anexos'
import { listarProdutos, type Produto } from '../../lib/almoxarifado'
import { parseNFeXml, type ItemNFe } from '../../lib/nfeXml'
import { parseNFePdf } from '../../lib/pdfNFe'
import {
  buscarCategoriasCusto,
  confirmarConferencia,
  importarNFe,
  listarItensNota,
  listarNotas,
  rejeitarNota,
  vincularProdutoItem,
  type NotaFiscal as NotaFiscalRow,
  type NotaItem,
} from '../../lib/notaFiscal'
import { formatarData } from '../../utils/data'
import { formatarMoeda } from '../../utils/moeda'

const ENTIDADE_NOTA = 'nota_fiscal'

const STATUS_CLASSE: Record<NotaFiscalRow['status'], string> = {
  'Pendente conferência': 'bg-amber-500/15 text-amber-300',
  Conferida: 'bg-emerald-500/15 text-emerald-400',
  Rejeitada: 'bg-red-500/15 text-red-400',
}

function normalizar(texto: string): string {
  return texto.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
}

export function NotaFiscal() {
  const { vinculos, session } = useAuth()
  const unidade = vinculos[0]?.unidade

  const [produtos, setProdutos] = useState<Produto[]>([])
  const [categorias, setCategorias] = useState<{ id: string; nome: string }[]>([])
  const [notas, setNotas] = useState<NotaFiscalRow[]>([])
  const [carregando, setCarregando] = useState(true)
  const [arrastando, setArrastando] = useState(false)
  const [mensagem, setMensagem] = useState<{ tipo: 'ok' | 'erro'; texto: string } | null>(null)
  const [importando, setImportando] = useState(false)

  const [selecionada, setSelecionada] = useState<NotaFiscalRow | null>(null)
  const [itens, setItens] = useState<NotaItem[]>([])
  const [categoriaId, setCategoriaId] = useState('')
  const [confirmando, setConfirmando] = useState(false)

  const [anexos, setAnexos] = useState<Anexo[]>([])
  const [enviandoAnexo, setEnviandoAnexo] = useState(false)

  const [mostrarManual, setMostrarManual] = useState(false)
  const [formManual, setFormManual] = useState({ emitenteNome: '', numero: '', serie: '', dataEmissao: '' })
  const [itensManual, setItensManual] = useState<{ descricao: string; unidadeMedida: string; qtd: string; valorUnit: string }[]>(
    [{ descricao: '', unidadeMedida: '', qtd: '', valorUnit: '' }],
  )
  const [salvandoManual, setSalvandoManual] = useState(false)

  const inputRef = useRef<HTMLInputElement>(null)
  const anexoInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!unidade) return
    listarProdutos(unidade.empresa_id).then(setProdutos)
    buscarCategoriasCusto(unidade.empresa_id).then(setCategorias)
    recarregar()
  }, [unidade])

  function recarregar() {
    if (!unidade) return
    setCarregando(true)
    listarNotas(unidade.id)
      .then(setNotas)
      .finally(() => setCarregando(false))
  }

  async function processarArquivos(arquivos: FileList | null) {
    if (!unidade || !arquivos) return

    for (const arquivo of Array.from(arquivos)) {
      const nomeMinusculo = arquivo.name.toLowerCase()
      const ehXml = nomeMinusculo.endsWith('.xml')
      const ehPdf = nomeMinusculo.endsWith('.pdf')

      if (!ehXml && !ehPdf) {
        setMensagem({
          tipo: 'erro',
          texto: `"${arquivo.name}": pra importar preciso do XML ou do PDF (DANFE) da NFe. Foto e romaneio podem ser anexados depois de abrir a nota na lista.`,
        })
        continue
      }

      setImportando(true)
      const resultado = ehXml ? parseNFeXml(await arquivo.text()) : await parseNFePdf(arquivo)

      if ('erro' in resultado) {
        setMensagem({ tipo: 'erro', texto: `"${arquivo.name}": ${resultado.erro}` })
        setImportando(false)
        continue
      }

      const importado = await importarNFe(unidade.empresa_id, unidade.id, resultado, ehXml ? 'xml' : 'pdf')
      setMensagem({ tipo: importado.ok ? 'ok' : 'erro', texto: importado.mensagem })
      setImportando(false)
    }

    recarregar()
  }

  function aoSoltar(e: DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setArrastando(false)
    processarArquivos(e.dataTransfer.files)
  }

  function atualizarItemManual(idx: number, campo: 'descricao' | 'unidadeMedida' | 'qtd' | 'valorUnit', valor: string) {
    setItensManual((atual) => atual.map((it, i) => (i === idx ? { ...it, [campo]: valor } : it)))
  }

  function adicionarItemManual() {
    setItensManual((atual) => [...atual, { descricao: '', unidadeMedida: '', qtd: '', valorUnit: '' }])
  }

  function removerItemManual(idx: number) {
    setItensManual((atual) => (atual.length > 1 ? atual.filter((_, i) => i !== idx) : atual))
  }

  function fecharManual() {
    setMostrarManual(false)
    setFormManual({ emitenteNome: '', numero: '', serie: '', dataEmissao: '' })
    setItensManual([{ descricao: '', unidadeMedida: '', qtd: '', valorUnit: '' }])
  }

  async function salvarManual() {
    if (!unidade || !formManual.emitenteNome.trim()) {
      setMensagem({ tipo: 'erro', texto: 'Informe pelo menos o nome do fornecedor.' })
      return
    }

    const itens: ItemNFe[] = itensManual
      .filter((it) => it.descricao.trim())
      .map((it) => {
        const qtd = it.qtd ? Number(it.qtd.replace(',', '.')) : null
        const valorUnit = it.valorUnit ? Number(it.valorUnit.replace(',', '.')) : null
        return {
          codigoFornecedor: null,
          descricao: it.descricao.trim(),
          ncm: null,
          unidadeMedida: it.unidadeMedida.trim() || null,
          qtd: qtd != null && !Number.isNaN(qtd) ? qtd : null,
          valorUnit: valorUnit != null && !Number.isNaN(valorUnit) ? valorUnit : null,
          valorTotal:
            qtd != null && valorUnit != null && !Number.isNaN(qtd) && !Number.isNaN(valorUnit)
              ? Math.round(qtd * valorUnit * 100) / 100
              : null,
        }
      })

    if (itens.length === 0) {
      setMensagem({ tipo: 'erro', texto: 'Adicione pelo menos um item.' })
      return
    }

    setSalvandoManual(true)
    setMensagem(null)
    try {
      const valorTotal = itens.reduce((soma, it) => soma + (it.valorTotal ?? 0), 0)
      const resultado = await importarNFe(
        unidade.empresa_id,
        unidade.id,
        {
          chaveAcesso: null,
          numero: formManual.numero.trim() || null,
          serie: formManual.serie.trim() || null,
          emitenteCnpj: null,
          emitenteNome: formManual.emitenteNome.trim(),
          dataEmissao: formManual.dataEmissao || null,
          valorTotal: valorTotal || null,
          itens,
        },
        'manual',
      )
      setMensagem({ tipo: resultado.ok ? 'ok' : 'erro', texto: resultado.mensagem })
      if (resultado.ok) {
        fecharManual()
        recarregar()
      }
    } catch (e) {
      setMensagem({ tipo: 'erro', texto: e instanceof Error ? e.message : 'Erro ao lançar nota.' })
    } finally {
      setSalvandoManual(false)
    }
  }

  async function selecionarNota(nota: NotaFiscalRow) {
    setSelecionada(nota)
    setCategoriaId('')
    setItens([])
    carregarAnexos(nota.id)

    if (nota.status !== 'Pendente conferência') return

    const dados = await listarItensNota(nota.id)

    const produtosNorm = produtos.map((p) => ({ ...p, norm: normalizar(p.nome) }))
    const comSugestao = await Promise.all(
      dados.map(async (item) => {
        if (item.produto_id) return item
        const descNorm = normalizar(item.descricao)
        const sugestao = produtosNorm.find((p) => descNorm.includes(p.norm) || p.norm.includes(descNorm))
        if (sugestao) {
          await vincularProdutoItem(item.id, sugestao.id)
          return { ...item, produto_id: sugestao.id }
        }
        return item
      }),
    )
    setItens(comSugestao)
  }

  function carregarAnexos(notaId: string) {
    listarAnexos(ENTIDADE_NOTA, notaId).then(setAnexos)
  }

  async function enviarAnexoNota(arquivo: File | undefined) {
    if (!unidade || !selecionada || !session || !arquivo) return
    setEnviandoAnexo(true)
    setMensagem(null)
    try {
      await enviarAnexo(unidade.empresa_id, ENTIDADE_NOTA, selecionada.id, arquivo, session.user.id)
      carregarAnexos(selecionada.id)
    } catch (e) {
      setMensagem({ tipo: 'erro', texto: e instanceof Error ? e.message : 'Erro ao enviar anexo.' })
    } finally {
      setEnviandoAnexo(false)
      if (anexoInputRef.current) anexoInputRef.current.value = ''
    }
  }

  async function abrirAnexo(anexo: Anexo) {
    const url = await urlAnexo(anexo.storage_path)
    window.open(url, '_blank', 'noopener')
  }

  async function removerAnexo(anexo: Anexo) {
    await excluirAnexo(anexo)
    if (selecionada) carregarAnexos(selecionada.id)
  }

  async function mudarProdutoItem(itemId: string, produtoId: string) {
    await vincularProdutoItem(itemId, produtoId || null)
    setItens((atual) => atual.map((i) => (i.id === itemId ? { ...i, produto_id: produtoId || null } : i)))
  }

  async function confirmar() {
    if (!selecionada || !session) return
    setConfirmando(true)
    setMensagem(null)
    try {
      await confirmarConferencia(selecionada, itens, categoriaId || null, session.user.id)
      setMensagem({ tipo: 'ok', texto: 'Nota conferida: movimento de estoque e lançamento de custo criados.' })
      setSelecionada(null)
      recarregar()
    } catch (e) {
      setMensagem({ tipo: 'erro', texto: e instanceof Error ? e.message : 'Erro ao confirmar.' })
    } finally {
      setConfirmando(false)
    }
  }

  async function rejeitar() {
    if (!selecionada) return
    await rejeitarNota(selecionada.id)
    setSelecionada(null)
    recarregar()
  }

  const inputCls =
    'rounded border border-white/10 px-2 py-1.5 text-sm bg-slate-900 text-slate-100 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400'

  return (
    <div>
      <h1 className="mb-4 text-lg font-semibold text-slate-100">Nota fiscal</h1>

      <div
        onDragOver={(e) => {
          e.preventDefault()
          setArrastando(true)
        }}
        onDragLeave={() => setArrastando(false)}
        onDrop={aoSoltar}
        onClick={() => inputRef.current?.click()}
        className={`mb-4 cursor-pointer rounded border-2 border-dashed p-8 text-center text-sm ${
          arrastando ? 'border-slate-500 bg-white/5' : 'border-white/10 text-slate-500'
        }`}
      >
        Arraste o XML ou o PDF (DANFE) da NFe aqui, ou clique para escolher o arquivo.
        <br />
        <span className="text-xs text-slate-500">
          O XML é mais confiável. Pelo PDF os itens são lidos automaticamente, mas confira as quantidades antes de
          confirmar. Foto e romaneio podem ser anexados depois, na nota já importada.
        </span>
        <input
          ref={inputRef}
          type="file"
          accept=".xml,.pdf"
          multiple
          className="hidden"
          onChange={(e) => processarArquivos(e.target.files)}
        />
      </div>

      <div className="mb-4">
        <button
          onClick={() => (mostrarManual ? fecharManual() : setMostrarManual(true))}
          className="text-sm text-slate-400 hover:underline"
        >
          {mostrarManual ? 'Cancelar lançamento manual' : '+ Lançar nota manualmente (sem XML/PDF)'}
        </button>
      </div>

      {mostrarManual && (
        <div className="mb-4 rounded-xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-4">
          <p className="mb-3 text-sm font-medium text-slate-300">Lançar nota manualmente</p>
          <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            <div className="col-span-2">
              <label className="mb-1 block text-xs text-slate-500">Fornecedor / Remetente</label>
              <input
                value={formManual.emitenteNome}
                onChange={(e) => setFormManual((f) => ({ ...f, emitenteNome: e.target.value }))}
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-500">Número</label>
              <input
                value={formManual.numero}
                onChange={(e) => setFormManual((f) => ({ ...f, numero: e.target.value }))}
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-500">Série</label>
              <input
                value={formManual.serie}
                onChange={(e) => setFormManual((f) => ({ ...f, serie: e.target.value }))}
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-500">Data de emissão</label>
              <input
                type="date"
                value={formManual.dataEmissao}
                onChange={(e) => setFormManual((f) => ({ ...f, dataEmissao: e.target.value }))}
                className={inputCls}
              />
            </div>
          </div>

          <table className="mb-2 w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left text-slate-500">
                <th className="py-1 font-medium">Descrição</th>
                <th className="py-1 font-medium">Unidade</th>
                <th className="py-1 font-medium">Qtd.</th>
                <th className="py-1 font-medium">Valor unit.</th>
                <th className="py-1"></th>
              </tr>
            </thead>
            <tbody>
              {itensManual.map((item, idx) => (
                <tr key={idx} className="border-b border-white/5 last:border-0">
                  <td className="py-1 pr-2">
                    <input
                      value={item.descricao}
                      onChange={(e) => atualizarItemManual(idx, 'descricao', e.target.value)}
                      className={inputCls}
                    />
                  </td>
                  <td className="w-20 py-1 pr-2">
                    <input
                      value={item.unidadeMedida}
                      onChange={(e) => atualizarItemManual(idx, 'unidadeMedida', e.target.value)}
                      placeholder="kg, un..."
                      className={inputCls}
                    />
                  </td>
                  <td className="w-24 py-1 pr-2">
                    <input
                      value={item.qtd}
                      onChange={(e) => atualizarItemManual(idx, 'qtd', e.target.value)}
                      className={inputCls}
                    />
                  </td>
                  <td className="w-28 py-1 pr-2">
                    <input
                      value={item.valorUnit}
                      onChange={(e) => atualizarItemManual(idx, 'valorUnit', e.target.value)}
                      className={inputCls}
                    />
                  </td>
                  <td className="w-8 py-1">
                    <button onClick={() => removerItemManual(idx)} className="text-xs text-red-400 hover:underline">
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button onClick={adicionarItemManual} className="mb-4 text-xs text-slate-400 hover:underline">
            + Adicionar item
          </button>

          <div>
            <button
              onClick={salvarManual}
              disabled={salvandoManual}
              className="rounded bg-gradient-to-r from-violet-500 to-fuchsia-500 px-4 py-2 text-sm font-semibold text-white shadow-[0_0_18px_rgba(168,85,247,0.35)] transition hover:from-violet-400 hover:to-fuchsia-400 disabled:opacity-60 disabled:shadow-none"
            >
              {salvandoManual ? 'Salvando...' : 'Lançar nota'}
            </button>
          </div>
        </div>
      )}

      {importando && <p className="mb-3 text-sm text-slate-500">Processando...</p>}
      {mensagem && (
        <p className={`mb-4 text-sm ${mensagem.tipo === 'ok' ? 'text-emerald-400' : 'text-red-400'}`}>{mensagem.texto}</p>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="overflow-x-auto rounded-xl border border-white/10 bg-slate-900/60 backdrop-blur-xl">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left text-slate-500">
                <th className="px-3 py-2 font-medium">Nº</th>
                <th className="px-3 py-2 font-medium">Emitente</th>
                <th className="px-3 py-2 font-medium">Valor</th>
                <th className="px-3 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {carregando && (
                <tr>
                  <td colSpan={4} className="px-3 py-4 text-center text-slate-500">
                    Carregando...
                  </td>
                </tr>
              )}
              {!carregando && notas.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-3 py-4 text-center text-slate-500">
                    Nenhuma nota importada.
                  </td>
                </tr>
              )}
              {notas.map((n) => (
                <tr
                  key={n.id}
                  onClick={() => selecionarNota(n)}
                  className={`cursor-pointer border-b border-white/5 last:border-0 hover:bg-white/5 ${
                    selecionada?.id === n.id ? 'bg-white/5' : ''
                  }`}
                >
                  <td className="px-3 py-2">{n.numero ?? '—'}</td>
                  <td className="px-3 py-2 text-slate-400">{n.emitente_nome ?? '—'}</td>
                  <td className="px-3 py-2 text-slate-400">{formatarMoeda(n.valor_total)}</td>
                  <td className="px-3 py-2">
                    <span className={`rounded px-2 py-0.5 text-xs ${STATUS_CLASSE[n.status]}`}>{n.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div>
          {!selecionada ? (
            <p className="text-sm text-slate-500">Clique numa nota pra ver detalhes e anexos.</p>
          ) : (
            <div className="rounded-xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-4">
              <p className="mb-1 text-sm font-medium text-slate-300">
                NF {selecionada.numero} — {selecionada.emitente_nome}
              </p>
              <p className="mb-3 text-xs text-slate-500">
                {formatarData(selecionada.data_emissao)} · {formatarMoeda(selecionada.valor_total)}
              </p>

              {selecionada.status === 'Pendente conferência' && (
                <>
                  <table className="mb-3 w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/10 text-left text-slate-500">
                        <th className="py-1 font-medium">Descrição (NF)</th>
                        <th className="py-1 font-medium">Qtd.</th>
                        <th className="py-1 font-medium">Produto do catálogo</th>
                      </tr>
                    </thead>
                    <tbody>
                      {itens.map((item) => (
                        <tr key={item.id} className="border-b border-white/5 last:border-0">
                          <td className="py-1">{item.descricao}</td>
                          <td className="py-1 text-slate-400">{item.qtd}</td>
                          <td className="py-1">
                            <select
                              value={item.produto_id ?? ''}
                              onChange={(e) => mudarProdutoItem(item.id, e.target.value)}
                              className={`${inputCls} ${!item.produto_id ? 'border-red-500/30' : ''}`}
                            >
                              <option value="">Selecione</option>
                              {produtos.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.nome}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <div className="mb-3">
                    <label className="mb-1 block text-xs text-slate-500">Categoria do lançamento de custo</label>
                    <select value={categoriaId} onChange={(e) => setCategoriaId(e.target.value)} className={inputCls}>
                      <option value="">—</option>
                      {categorias.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nome}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={confirmar}
                      disabled={confirmando}
                      className="rounded bg-gradient-to-r from-violet-500 to-fuchsia-500 px-4 py-2 text-sm font-semibold text-white shadow-[0_0_18px_rgba(168,85,247,0.35)] transition hover:from-violet-400 hover:to-fuchsia-400 disabled:opacity-60 disabled:shadow-none"
                    >
                      {confirmando ? 'Confirmando...' : 'Confirmar conferência'}
                    </button>
                    <button
                      onClick={rejeitar}
                      className="rounded border border-red-500/30 px-4 py-2 text-sm text-red-400 hover:bg-red-500/10"
                    >
                      Rejeitar
                    </button>
                  </div>
                </>
              )}

              <div className="mt-4 border-t border-white/5 pt-3">
                <p className="mb-2 text-xs font-medium text-slate-500">
                  Anexos (romaneio, comprovante...)
                </p>
                {anexos.length === 0 && <p className="mb-2 text-xs text-slate-500">Nenhum anexo.</p>}
                <ul className="mb-2 space-y-1">
                  {anexos.map((a) => (
                    <li key={a.id} className="flex items-center justify-between text-sm">
                      <button onClick={() => abrirAnexo(a)} className="truncate text-left text-slate-300 hover:underline">
                        {a.nome_arquivo}
                      </button>
                      <button onClick={() => removerAnexo(a)} className="ml-2 shrink-0 text-xs text-red-400 hover:underline">
                        Remover
                      </button>
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => anexoInputRef.current?.click()}
                  disabled={enviandoAnexo}
                  className="rounded border border-white/10 px-3 py-1.5 text-xs text-slate-400 hover:bg-white/5 disabled:opacity-60"
                >
                  {enviandoAnexo ? 'Enviando...' : '+ Anexar arquivo (PDF, JPG, PNG)'}
                </button>
                <input
                  ref={anexoInputRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                  onChange={(e) => enviarAnexoNota(e.target.files?.[0])}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
