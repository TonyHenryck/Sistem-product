import JSZip from 'jszip'
import { gravar } from './db'
import { pdfjs } from './pdf'
import type { Arquivo, Capitulo, Livro } from './types'
import { novoId } from './util'

const semExt = (n: string) => n.replace(/\.[^.]+$/, '')

function novo(base: Partial<Livro> & Pick<Livro, 'titulo' | 'tipo'>): Livro {
  return { id: novoId(), autor: '', criadoEm: Date.now(), pos: 0, resumo: '', ...base }
}

/** Divide texto corrido em parágrafos (uma ou mais quebras de linha). */
function paragrafosDeTexto(t: string): string[] {
  return t
    .replace(/\r/g, '')
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean)
}

const BLOCOS = 'h1,h2,h3,h4,h5,h6,p,li,blockquote,pre,figcaption,td'

function paragrafosDeHtml(doc: Document): string[] {
  doc.querySelectorAll('script,style,nav,header,footer,aside,noscript').forEach((e) => e.remove())
  const raiz = doc.querySelector('article') ?? doc.body
  const out: string[] = []
  raiz.querySelectorAll(BLOCOS).forEach((el) => {
    // evita duplicar texto de blocos aninhados (ex.: li > p)
    if (el.querySelector(BLOCOS)) return
    const t = (el.textContent ?? '').replace(/\s+/g, ' ').trim()
    if (t) out.push(t)
  })
  if (!out.length) return paragrafosDeTexto(raiz.textContent ?? '')
  return out
}

export function livroDeTexto(titulo: string, texto: string): Livro {
  const paragrafos = paragrafosDeTexto(texto)
  if (!paragrafos.length) throw new Error('Texto vazio.')
  return novo({ titulo: titulo || 'Sem título', tipo: 'texto', capitulos: [{ titulo: 'Texto', paragrafos }] })
}

async function livroDeEpub(arq: File): Promise<Livro> {
  const zip = await JSZip.loadAsync(await arq.arrayBuffer())
  const ler = async (caminho: string) => {
    const f = zip.file(decodeURIComponent(caminho))
    if (!f) throw new Error('Arquivo ausente no EPUB: ' + caminho)
    return f.async('string')
  }
  const xml = (s: string) => new DOMParser().parseFromString(s, 'application/xml')
  const container = xml(await ler('META-INF/container.xml'))
  const opfCaminho = container.querySelector('rootfile')?.getAttribute('full-path')
  if (!opfCaminho) throw new Error('EPUB inválido.')
  const opf = xml(await ler(opfCaminho))
  const base = opfCaminho.includes('/') ? opfCaminho.slice(0, opfCaminho.lastIndexOf('/') + 1) : ''
  const meta = (tag: string) => opf.getElementsByTagNameNS('*', tag)[0]?.textContent?.trim() ?? ''

  const manifesto = new Map<string, string>()
  opf.querySelectorAll('manifest > item').forEach((i) => manifesto.set(i.getAttribute('id') ?? '', i.getAttribute('href') ?? ''))
  const ordem = [...opf.querySelectorAll('spine > itemref')].map((i) => manifesto.get(i.getAttribute('idref') ?? '')).filter(Boolean) as string[]

  const capitulos: Capitulo[] = []
  for (const href of ordem) {
    let html: string
    try {
      html = await ler(base + href.split('#')[0])
    } catch {
      continue
    }
    const doc = new DOMParser().parseFromString(html, 'text/html')
    const titulo = doc.querySelector('h1,h2,h3')?.textContent?.replace(/\s+/g, ' ').trim()
    const paragrafos = paragrafosDeHtml(doc)
    if (paragrafos.join('').length < 40) continue
    capitulos.push({ titulo: titulo || `Seção ${capitulos.length + 1}`, paragrafos })
  }
  if (!capitulos.length) throw new Error('Não consegui extrair texto deste EPUB (pode ter DRM).')
  return novo({ titulo: meta('title') || semExt(arq.name), autor: meta('creator'), tipo: 'epub', capitulos })
}

async function livroDePdf(arq: File): Promise<Livro> {
  const buf = await arq.arrayBuffer()
  const pdf = await pdfjs.getDocument({ data: buf.slice(0) }).promise
  let titulo = semExt(arq.name)
  let autor = ''
  try {
    const info = (await pdf.getMetadata()).info as { Title?: string; Author?: string }
    const lixo = /^(untitled|anonymous|microsoft word|sem t[ií]tulo)/i
    if (info?.Title?.trim() && info.Title.length > 3 && !lixo.test(info.Title.trim())) titulo = info.Title.trim()
    if (info?.Author?.trim() && !lixo.test(info.Author.trim())) autor = info.Author.trim()
  } catch {
    /* sem metadados */
  }
  const l = novo({ titulo, autor, tipo: 'pdf', paginas: pdf.numPages, pos: 1 })
  const a: Arquivo = { id: l.id, blob: new Blob([buf], { type: 'application/pdf' }) }
  await gravar('arquivos', a)
  return l
}

export async function importarArquivo(arq: File): Promise<Livro> {
  const nome = arq.name.toLowerCase()
  let livro: Livro
  if (nome.endsWith('.pdf')) livro = await livroDePdf(arq)
  else if (nome.endsWith('.epub')) livro = await livroDeEpub(arq)
  else if (/\.(html?|xhtml)$/.test(nome)) {
    const doc = new DOMParser().parseFromString(await arq.text(), 'text/html')
    const titulo = doc.querySelector('title')?.textContent?.trim() || semExt(arq.name)
    const paragrafos = paragrafosDeHtml(doc)
    if (!paragrafos.length) throw new Error('Sem texto no HTML.')
    livro = novo({ titulo, tipo: 'texto', capitulos: [{ titulo: 'Texto', paragrafos }] })
  } else if (/\.(txt|md|markdown)$/.test(nome)) {
    const t = (await arq.text()).replace(/^#{1,6}\s+/gm, '')
    livro = livroDeTexto(semExt(arq.name), t)
  } else throw new Error(`Formato não suportado: ${arq.name}`)
  await gravar('livros', livro)
  return livro
}
