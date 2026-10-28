import { useState } from 'react'
import { TEMAS, temaPorId } from './temas'
import type { Livro, Marca } from './types'
import { descreverLocal, formatarData } from './util'

interface Props {
  livros: Livro[]
  marcas: Marca[]
  onAbrir: (livroId: string, marcaId: string) => void
}

/** Todas as marcações de todos os livros, para cruzar ideias entre fontes. */
export function Revisao({ livros, marcas, onAbrir }: Props) {
  const [busca, setBusca] = useState('')
  const [tema, setTema] = useState<string | null>(null)
  const q = busca.trim().toLowerCase()
  const por = new Map(livros.map((l) => [l.id, l]))

  const lista = marcas
    .filter((m) => por.has(m.livroId))
    .filter((m) => !tema || m.tema === tema)
    .filter((m) => !q || m.trecho.toLowerCase().includes(q) || m.nota.toLowerCase().includes(q))
    .sort((a, b) => b.criadoEm - a.criadoEm)

  return (
    <div className="revisao">
      <h1>Revisão</h1>
      <p className="dica">Tudo que você marcou, de todas as leituras. Filtre por lente para comparar como autores diferentes explicam o mesmo comportamento.</p>
      <input className="busca" placeholder="Buscar em trechos e anotações…" value={busca} onChange={(e) => setBusca(e.target.value)} />
      <div className="filtros">
        <button className={!tema ? 'on' : ''} onClick={() => setTema(null)}>Todas</button>
        {TEMAS.map((t) => (
          <button key={t.id} className={tema === t.id ? 'on' : ''} onClick={() => setTema(tema === t.id ? null : t.id)}>
            <span className="bolinha" style={{ background: t.cor }} /> {t.nome} · {marcas.filter((m) => m.tema === t.id).length}
          </button>
        ))}
      </div>
      {!lista.length && <p className="dica">Nada por aqui ainda.</p>}
      <div className="lista-marcas larga">
        {lista.map((m) => {
          const l = por.get(m.livroId)!
          return (
            <div key={m.id} className="cartao-marca" style={{ ['--cor' as string]: temaPorId(m.tema).cor }} onClick={() => onAbrir(m.livroId, m.id)}>
              <div className="cartao-topo">
                <strong>{temaPorId(m.tema).nome}</strong>
                <span className="local">{l.titulo} · {descreverLocal(m, l.capitulos?.map((c) => c.titulo))} · {formatarData(m.criadoEm)}</span>
              </div>
              <q>{m.trecho}</q>
              {m.nota && <p className="nota">{m.nota}</p>}
            </div>
          )
        })}
      </div>
    </div>
  )
}
