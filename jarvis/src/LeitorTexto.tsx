import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Seletor, type PontoSel } from './Seletor'
import { temaPorId } from './temas'
import type { Livro, Local, Marca } from './types'

interface Props {
  livro: Livro
  marcas: Marca[]
  ativaId: string | null
  irPara: { id: string; n: number } | null
  tamanho: number
  onCriar: (local: Local, trecho: string, tema: string) => void
  onAtiva: (id: string) => void
  onPos: (cap: number) => void
  avisar: (msg: string) => void
}

interface Sel {
  cap: number
  par: number
  ini: number
  fim: number
  trecho: string
  ponto: PontoSel
}

const paragrafoDe = (n: Node) => ((n.nodeType === 3 ? n.parentElement : (n as HTMLElement))?.closest('p[data-i]') ?? null) as HTMLElement | null

export function LeitorTexto({ livro, marcas, ativaId, irPara, tamanho, onCriar, onAtiva, onPos, avisar }: Props) {
  const caps = livro.capitulos ?? []
  const [cap, setCap] = useState(Math.min(livro.pos, Math.max(caps.length - 1, 0)))
  const [sel, setSel] = useState<Sel | null>(null)
  const rolagem = useRef<HTMLDivElement>(null)

  const doCap = useMemo(() => marcas.filter((m) => m.local.t === 'txt' && m.local.cap === cap), [marcas, cap])

  // vai até uma marcação (clique na lateral)
  useEffect(() => {
    if (!irPara) return
    const m = marcas.find((x) => x.id === irPara.id)
    if (!m || m.local.t !== 'txt') return
    if (m.local.cap !== cap) {
      setCap(m.local.cap)
      onPos(m.local.cap)
    }
    const t = setTimeout(() => document.getElementById('m-' + m.id)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [irPara])

  const mudarCap = (i: number) => {
    if (i < 0 || i >= caps.length) return
    setCap(i)
    onPos(i)
    setSel(null)
    rolagem.current?.scrollTo({ top: 0 })
  }

  const ler = useCallback(() => {
    const s = window.getSelection()
    if (!s || s.isCollapsed || !s.rangeCount) return setSel(null)
    const r = s.getRangeAt(0)
    const pa = paragrafoDe(r.startContainer)
    const pb = paragrafoDe(r.endContainer)
    if (!pa || pa !== pb) {
      if (pa && pb) avisar('Marque um trecho dentro de um mesmo parágrafo.')
      return setSel(null)
    }
    const pre = document.createRange()
    pre.selectNodeContents(pa)
    pre.setEnd(r.startContainer, r.startOffset)
    const ini = pre.toString().length
    const bruto = r.toString()
    const trecho = bruto.trim()
    if (!trecho) return setSel(null)
    const ajuste = bruto.length - bruto.trimStart().length
    const rect = r.getBoundingClientRect()
    setSel({ cap, par: Number(pa.dataset.i), ini: ini + ajuste, fim: ini + ajuste + trecho.length, trecho, ponto: { x: rect.left + rect.width / 2, y: rect.top } })
  }, [cap, avisar])

  const escolher = useCallback(
    (tema: string) => {
      if (!sel) return
      const conflita = doCap.some((m) => m.local.t === 'txt' && m.local.par === sel.par && sel.ini < m.local.fim && sel.fim > m.local.ini)
      if (conflita) {
        avisar('Esse trecho já tem marcação. Abra-a na lateral para editar.')
      } else {
        onCriar({ t: 'txt', cap: sel.cap, par: sel.par, ini: sel.ini, fim: sel.fim }, sel.trecho, tema)
      }
      window.getSelection()?.removeAllRanges()
      setSel(null)
    },
    [sel, doCap, onCriar, avisar]
  )

  useEffect(() => {
    const colapsou = () => {
      if (window.getSelection()?.isCollapsed) setSel(null)
    }
    document.addEventListener('selectionchange', colapsou)
    return () => document.removeEventListener('selectionchange', colapsou)
  }, [])

  useEffect(() => {
    const esconder = () => setSel(null)
    const el = rolagem.current
    el?.addEventListener('scroll', esconder, { passive: true })
    return () => el?.removeEventListener('scroll', esconder)
  }, [])

  const c = caps[cap]
  if (!c) return <div className="vazio">Sem conteúdo.</div>

  return (
    <div className="leitor" ref={rolagem}>
      {caps.length > 1 && (
        <div className="cap-nav">
          <button disabled={cap === 0} onClick={() => mudarCap(cap - 1)}>←</button>
          <select value={cap} onChange={(e) => mudarCap(Number(e.target.value))}>
            {caps.map((x, i) => (
              <option key={i} value={i}>{i + 1}. {x.titulo.slice(0, 70)}</option>
            ))}
          </select>
          <button disabled={cap === caps.length - 1} onClick={() => mudarCap(cap + 1)}>→</button>
        </div>
      )}
      <article className="texto" style={{ fontSize: tamanho }} onMouseUp={ler} onTouchEnd={() => setTimeout(ler, 60)} onKeyUp={ler}>
        {c.paragrafos.map((txt, pi) => (
          <Paragrafo key={pi} i={pi} txt={txt} marcas={doCap.filter((m) => m.local.t === 'txt' && m.local.par === pi)} ativaId={ativaId} onAtiva={onAtiva} />
        ))}
      </article>
      {caps.length > 1 && (
        <div className="cap-nav fim">
          <button disabled={cap === 0} onClick={() => mudarCap(cap - 1)}>← Anterior</button>
          <button disabled={cap === caps.length - 1} onClick={() => mudarCap(cap + 1)}>Próximo →</button>
        </div>
      )}
      {sel && <Seletor ponto={sel.ponto} onEscolher={escolher} />}
    </div>
  )
}

function Paragrafo({ i, txt, marcas, ativaId, onAtiva }: { i: number; txt: string; marcas: Marca[]; ativaId: string | null; onAtiva: (id: string) => void }) {
  const partes: React.ReactNode[] = []
  let pos = 0
  marcas
    .filter((m) => m.local.t === 'txt')
    .sort((a, b) => (a.local as { ini: number }).ini - (b.local as { ini: number }).ini)
    .forEach((m) => {
      const l = m.local as { ini: number; fim: number }
      if (l.ini < pos) return
      if (l.ini > pos) partes.push(txt.slice(pos, l.ini))
      const cor = temaPorId(m.tema).cor
      partes.push(
        <mark key={m.id} id={'m-' + m.id} className={m.id === ativaId ? 'ativa' : ''} style={{ ['--cor' as string]: cor }} title={m.nota} onClick={() => onAtiva(m.id)}>
          {txt.slice(l.ini, l.fim)}
        </mark>
      )
      pos = l.fim
    })
  if (pos < txt.length) partes.push(txt.slice(pos))
  return <p data-i={i}>{partes}</p>
}
