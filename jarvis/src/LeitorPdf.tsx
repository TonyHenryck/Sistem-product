import { useCallback, useEffect, useRef, useState } from 'react'
import 'pdfjs-dist/web/pdf_viewer.css'
import { pegar } from './db'
import { pdfjs, type PDFDocumentProxy } from './pdf'
import { Seletor, type PontoSel } from './Seletor'
import { temaPorId } from './temas'
import type { Arquivo, Livro, Local, Marca } from './types'

type Rect = [number, number, number, number]

interface Props {
  livro: Livro
  marcas: Marca[]
  ativaId: string | null
  irPara: { id: string; n: number } | null
  zoom: number
  onCriar: (local: Local, trecho: string, tema: string) => void
  onAtiva: (id: string) => void
  onPos: (pagina: number) => void
}

interface Sel {
  pagina: number
  rects: Rect[]
  trecho: string
  ponto: PontoSel
}

export function LeitorPdf({ livro, marcas, ativaId, irPara, zoom, onCriar, onAtiva, onPos }: Props) {
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null)
  const [erro, setErro] = useState('')
  const [largura, setLargura] = useState(0)
  const [proporcao, setProporcao] = useState(1.414)
  const [sel, setSel] = useState<Sel | null>(null)
  const rolagem = useRef<HTMLDivElement>(null)
  const lista = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let vivo = true
    let carga: ReturnType<typeof pdfjs.getDocument> | null = null
    ;(async () => {
      try {
        const a = await pegar<Arquivo>('arquivos', livro.id)
        if (!a) throw new Error('Arquivo do PDF não encontrado. Importe-o de novo.')
        carga = pdfjs.getDocument({ data: await a.blob.arrayBuffer() })
        const doc = await carga.promise
        if (!vivo) return
        const p1 = await doc.getPage(1)
        const v = p1.getViewport({ scale: 1 })
        setProporcao(v.height / v.width)
        setPdf(doc)
      } catch (e) {
        setErro((e as Error).message)
      }
    })()
    return () => {
      vivo = false
      carga?.destroy()
    }
  }, [livro.id])

  // largura disponível, acompanhando redimensionamento
  useEffect(() => {
    const el = rolagem.current
    if (!el) return
    const medir = () => setLargura(Math.min(el.clientWidth - 32, 980))
    medir()
    const ro = new ResizeObserver(medir)
    ro.observe(el)
    return () => ro.disconnect()
  }, [pdf])

  // abre na última página lida
  useEffect(() => {
    if (!pdf) return
    const t = setTimeout(() => document.getElementById('pg-' + Math.max(livro.pos, 1))?.scrollIntoView(), 50)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pdf])

  // salta para uma marcação
  useEffect(() => {
    if (!irPara) return
    const m = marcas.find((x) => x.id === irPara.id)
    if (!m || m.local.t !== 'pdf') return
    const pg = document.getElementById('pg-' + m.local.pagina)
    const el = rolagem.current
    if (pg && el) el.scrollTo({ top: pg.offsetTop + (m.local.rects[0]?.[1] ?? 0) * pg.offsetHeight - 140, behavior: 'smooth' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [irPara])

  // página atual = a que cruza o topo da área visível
  useEffect(() => {
    const el = rolagem.current
    if (!el || !pdf) return
    let t: number
    const f = () => {
      clearTimeout(t)
      t = window.setTimeout(() => {
        const alvo = el.scrollTop + el.clientHeight * 0.3
        const pgs = lista.current?.children ?? []
        for (let i = 0; i < pgs.length; i++) {
          const p = pgs[i] as HTMLElement
          if (p.offsetTop + p.offsetHeight > alvo) return onPos(i + 1)
        }
      }, 250)
      setSel(null)
    }
    el.addEventListener('scroll', f, { passive: true })
    return () => {
      el.removeEventListener('scroll', f)
      clearTimeout(t)
    }
  }, [pdf, onPos])

  const ler = useCallback(
    (pagina: number, pagEl: HTMLElement) => {
      const s = window.getSelection()
      if (!s || s.isCollapsed || !s.rangeCount) return setSel(null)
      const r = s.getRangeAt(0)
      if (!pagEl.contains(r.commonAncestorContainer)) return
      const trecho = s.toString().replace(/\s+/g, ' ').trim()
      if (!trecho) return setSel(null)
      const base = pagEl.getBoundingClientRect()
      const rects: Rect[] = []
      for (const c of Array.from(r.getClientRects())) {
        if (c.width < 1 || c.height < 1) continue
        const q: Rect = [(c.left - base.left) / base.width, (c.top - base.top) / base.height, c.width / base.width, c.height / base.height]
        // descarta caixas que englobam outras (div do textLayer inteira)
        if (q[3] > 0.15) continue
        rects.push(q)
      }
      if (!rects.length) return setSel(null)
      const b = r.getBoundingClientRect()
      setSel({ pagina, rects, trecho, ponto: { x: b.left + b.width / 2, y: b.top } })
    },
    []
  )

  const escolher = useCallback(
    (tema: string) => {
      if (!sel) return
      onCriar({ t: 'pdf', pagina: sel.pagina, rects: sel.rects }, sel.trecho, tema)
      window.getSelection()?.removeAllRanges()
      setSel(null)
    },
    [sel, onCriar]
  )

  const clicar = (pagina: number, e: React.MouseEvent<HTMLElement>) => {
    if (!window.getSelection()?.isCollapsed) return
    const b = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - b.left) / b.width
    const y = (e.clientY - b.top) / b.height
    const hit = marcas.find((m) => m.local.t === 'pdf' && m.local.pagina === pagina && m.local.rects.some(([rx, ry, rw, rh]) => x >= rx && x <= rx + rw && y >= ry && y <= ry + rh))
    if (hit) onAtiva(hit.id)
  }

  if (erro) return <div className="vazio">{erro}</div>
  if (!pdf) return <div className="vazio">Abrindo PDF…</div>

  const L = largura * zoom
  return (
    <div className="leitor pdf" ref={rolagem}>
      <div className="pdf-lista" ref={lista}>
        {Array.from({ length: pdf.numPages }, (_, i) => i + 1).map((n) => (
          <PdfPagina
            key={n}
            n={n}
            pdf={pdf}
            largura={L}
            altura0={L * proporcao}
            marcas={marcas.filter((m) => m.local.t === 'pdf' && m.local.pagina === n)}
            ativaId={ativaId}
            onSoltar={ler}
            onClicar={clicar}
          />
        ))}
      </div>
      {sel && <Seletor ponto={sel.ponto} onEscolher={escolher} />}
    </div>
  )
}

interface PagProps {
  n: number
  pdf: PDFDocumentProxy
  largura: number
  altura0: number
  marcas: Marca[]
  ativaId: string | null
  onSoltar: (n: number, el: HTMLElement) => void
  onClicar: (n: number, e: React.MouseEvent<HTMLElement>) => void
}

function PdfPagina({ n, pdf, largura, altura0, marcas, ativaId, onSoltar, onClicar }: PagProps) {
  const raiz = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const camadaTexto = useRef<HTMLDivElement>(null)
  const [visivel, setVisivel] = useState(false)
  const [altura, setAltura] = useState<number | null>(null)

  useEffect(() => {
    const el = raiz.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisivel(e.isIntersecting), { rootMargin: '1200px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!visivel || largura < 50) return
    let cancelado = false
    let tarefa: { cancel: () => void; promise: Promise<unknown> } | null = null
    const cv = canvas.current
    const td = camadaTexto.current
    ;(async () => {
      const page = await pdf.getPage(n)
      if (cancelado || !cv || !td) return
      const escala = largura / page.getViewport({ scale: 1 }).width
      const vp = page.getViewport({ scale: escala })
      const dpr = window.devicePixelRatio || 1
      cv.width = Math.floor(vp.width * dpr)
      cv.height = Math.floor(vp.height * dpr)
      cv.style.width = vp.width + 'px'
      cv.style.height = vp.height + 'px'
      setAltura(vp.height)
      const ctx = cv.getContext('2d')
      if (!ctx) return
      tarefa = page.render({ canvas: cv, canvasContext: ctx, viewport: vp, transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined })
      try {
        await tarefa.promise
      } catch {
        return // cancelado
      }
      if (cancelado) return
      td.replaceChildren()
      td.style.setProperty('--scale-factor', String(escala))
      td.style.setProperty('--total-scale-factor', String(escala))
      await new pdfjs.TextLayer({ textContentSource: page.streamTextContent(), container: td, viewport: vp }).render()
    })()
    return () => {
      cancelado = true
      tarefa?.cancel()
      if (cv) {
        cv.width = 0
        cv.height = 0
      }
      td?.replaceChildren()
    }
  }, [visivel, largura, pdf, n])

  return (
    <div
      id={'pg-' + n}
      ref={raiz}
      className="pdf-pagina"
      style={{ width: largura, height: altura ?? altura0 }}
      onMouseUp={() => onSoltar(n, raiz.current!)}
      onClick={(e) => onClicar(n, e)}
    >
      <canvas ref={canvas} />
      <div className="pdf-marcas">
        {marcas.flatMap((m) =>
          m.local.t === 'pdf'
            ? m.local.rects.map((r, i) => (
                <span key={m.id + i} className={m.id === ativaId ? 'ativa' : ''} style={{ left: `${r[0] * 100}%`, top: `${r[1] * 100}%`, width: `${r[2] * 100}%`, height: `${r[3] * 100}%`, background: temaPorId(m.tema).cor }} />
              ))
            : []
        )}
      </div>
      <div className="textLayer" ref={camadaTexto} />
      <span className="pdf-num">{n}</span>
    </div>
  )
}
