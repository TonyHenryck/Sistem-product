import { useState } from 'react'
import { TEMAS, temaPorId } from './temas'
import type { Livro, Marca } from './types'
import { compararMarcas, descreverLocal } from './util'

interface Props {
  livro: Livro
  marcas: Marca[]
  ativaId: string | null
  onAtiva: (id: string) => void
  onMudar: (id: string, patch: Partial<Marca>) => void
  onRemover: (id: string) => void
  onResumo: (texto: string) => void
}

export function Painel({ livro, marcas, ativaId, onAtiva, onMudar, onRemover, onResumo }: Props) {
  const [aba, setAba] = useState<'marcas' | 'resumo'>('marcas')
  const [filtro, setFiltro] = useState<string | null>(null)
  const titulos = livro.capitulos?.map((c) => c.titulo)
  const lista = marcas.filter((m) => !filtro || m.tema === filtro).sort(compararMarcas)

  return (
    <aside className="painel">
      <div className="abas">
        <button className={aba === 'marcas' ? 'on' : ''} onClick={() => setAba('marcas')}>Marcações · {marcas.length}</button>
        <button className={aba === 'resumo' ? 'on' : ''} onClick={() => setAba('resumo')}>Análise</button>
      </div>

      {aba === 'resumo' ? (
        <div className="resumo">
          <p className="dica">Escreva com suas palavras. Estas perguntas ajudam a estudar o comportamento:</p>
          <ul className="perguntas">
            {TEMAS.slice(0, 6).map((t) => (
              <li key={t.id}><span className="bolinha" style={{ background: t.cor }} /> {t.pergunta}</li>
            ))}
          </ul>
          <textarea value={livro.resumo} onChange={(e) => onResumo(e.target.value)} placeholder="O que a pessoa fez? Qual foi a escolha? O que parece ter motivado? Ganhos e perdas? O que isso explica sobre outras pessoas?" rows={14} />
        </div>
      ) : (
        <>
          <div className="filtros">
            <button className={!filtro ? 'on' : ''} onClick={() => setFiltro(null)}>Todas</button>
            {TEMAS.map((t) => {
              const q = marcas.filter((m) => m.tema === t.id).length
              return q ? (
                <button key={t.id} className={filtro === t.id ? 'on' : ''} onClick={() => setFiltro(filtro === t.id ? null : t.id)}>
                  <span className="bolinha" style={{ background: t.cor }} /> {q}
                </button>
              ) : null
            })}
          </div>
          <div className="lista-marcas">
            {!lista.length && <p className="dica">Selecione um trecho no texto. Aparece uma barra com as lentes: use o mouse ou as teclas 1–7.</p>}
            {lista.map((m) => (
              <div key={m.id} className={'cartao-marca' + (m.id === ativaId ? ' ativa' : '')} style={{ ['--cor' as string]: temaPorId(m.tema).cor }} onClick={() => onAtiva(m.id)}>
                <div className="cartao-topo">
                  <select value={m.tema} onClick={(e) => e.stopPropagation()} onChange={(e) => onMudar(m.id, { tema: e.target.value })}>
                    {TEMAS.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}
                  </select>
                  <span className="local">{descreverLocal(m, titulos)}</span>
                </div>
                <q>{m.trecho}</q>
                <textarea rows={2} value={m.nota} placeholder={temaPorId(m.tema).pergunta} onClick={(e) => e.stopPropagation()} onChange={(e) => onMudar(m.id, { nota: e.target.value })} />
                <button className="link-perigo" onClick={(e) => { e.stopPropagation(); onRemover(m.id) }}>Remover</button>
              </div>
            ))}
          </div>
        </>
      )}
    </aside>
  )
}
