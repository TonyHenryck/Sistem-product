import { useEffect } from 'react'
import { TEMAS } from './temas'

export interface PontoSel {
  x: number
  y: number
}

/** Barra flutuante que aparece ao selecionar um trecho. Teclas 1–7 também marcam. */
export function Seletor({ ponto, onEscolher }: { ponto: PontoSel; onEscolher: (tema: string) => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT') return
      const i = Number(e.key) - 1
      if (i >= 0 && i < TEMAS.length) {
        e.preventDefault()
        onEscolher(TEMAS[i].id)
      }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onEscolher])

  const abaixo = ponto.y < 70
  return (
    <div
      className="seletor"
      style={{ left: ponto.x, top: ponto.y, transform: abaixo ? 'translate(-50%, 8px)' : 'translate(-50%, calc(-100% - 8px))' }}
      onMouseDown={(e) => e.preventDefault()}
      onTouchStart={(e) => e.preventDefault()}
    >
      {TEMAS.map((t, i) => (
        <button key={t.id} title={`${t.nome} (${i + 1}) — ${t.pergunta}`} onClick={() => onEscolher(t.id)}>
          <span className="bolinha" style={{ background: t.cor }} />
          <span className="seletor-nome">{t.nome}</span>
          <kbd>{i + 1}</kbd>
        </button>
      ))}
    </div>
  )
}
