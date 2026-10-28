import { useRef, useState } from 'react'
import type { Livro, Marca } from './types'
import { formatarData } from './util'

interface Props {
  livros: Livro[]
  marcas: Marca[]
  ocupado: boolean
  onAbrir: (id: string) => void
  onArquivos: (fs: File[]) => void
  onColar: (titulo: string, texto: string) => void
  onRenomear: (id: string, titulo: string) => void
  onApagar: (id: string) => void
}

const ROTULO = { pdf: 'PDF', epub: 'EPUB', texto: 'Texto' } as const

export function Biblioteca({ livros, marcas, ocupado, onAbrir, onArquivos, onColar, onRenomear, onApagar }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const [arrastando, setArrastando] = useState(false)
  const [colando, setColando] = useState(false)
  const [titulo, setTitulo] = useState('')
  const [texto, setTexto] = useState('')

  return (
    <div
      className={'biblioteca' + (arrastando ? ' arrastando' : '')}
      onDragOver={(e) => { e.preventDefault(); setArrastando(true) }}
      onDragLeave={() => setArrastando(false)}
      onDrop={(e) => { e.preventDefault(); setArrastando(false); onArquivos(Array.from(e.dataTransfer.files)) }}
    >
      <div className="bib-topo">
        <div>
          <h1>Sua biblioteca</h1>
          <p className="dica">Livros, PDFs, artigos e estudos. Tudo fica salvo neste aparelho.</p>
        </div>
        <div className="acoes">
          <button className="primario" onClick={() => input.current?.click()} disabled={ocupado}>{ocupado ? 'Importando…' : '+ Adicionar arquivos'}</button>
          <button onClick={() => setColando(true)}>Colar texto</button>
          <input ref={input} type="file" multiple hidden accept=".pdf,.epub,.txt,.md,.markdown,.html,.htm" onChange={(e) => { onArquivos(Array.from(e.target.files ?? [])); e.target.value = '' }} />
        </div>
      </div>

      {!livros.length && (
        <div className="vazio-grande">
          <div className="orbe" />
          <h2>Comece por aqui</h2>
          <p>Arraste um PDF, EPUB, TXT ou HTML para esta tela, ou use “Colar texto” para artigos da web.</p>
        </div>
      )}

      <div className="grade">
        {livros.map((l) => {
          const n = marcas.filter((m) => m.livroId === l.id).length
          return (
            <div key={l.id} className="livro" onClick={() => onAbrir(l.id)}>
              <span className={'etiqueta ' + l.tipo}>{ROTULO[l.tipo]}</span>
              <h3>{l.titulo}</h3>
              {l.autor && <p className="autor">{l.autor}</p>}
              <p className="meta">
                {n} marcações · {l.tipo === 'pdf' ? `${l.paginas} págs` : `${l.capitulos?.length ?? 0} seç.`} · {formatarData(l.criadoEm)}
              </p>
              <div className="livro-acoes" onClick={(e) => e.stopPropagation()}>
                <button className="link" onClick={() => { const t = prompt('Novo título:', l.titulo); if (t?.trim()) onRenomear(l.id, t.trim()) }}>Renomear</button>
                <button className="link-perigo" onClick={() => onApagar(l.id)}>Apagar</button>
              </div>
            </div>
          )
        })}
      </div>

      {colando && (
        <div className="modal" onClick={() => setColando(false)}>
          <div className="modal-caixa" onClick={(e) => e.stopPropagation()}>
            <h2>Colar texto</h2>
            <input placeholder="Título (ex.: Artigo sobre aversão à perda)" value={titulo} onChange={(e) => setTitulo(e.target.value)} />
            <textarea rows={12} placeholder="Cole aqui o texto. Cada linha vira um parágrafo." value={texto} onChange={(e) => setTexto(e.target.value)} />
            <div className="acoes">
              <button onClick={() => setColando(false)}>Cancelar</button>
              <button className="primario" disabled={!texto.trim()} onClick={() => { onColar(titulo.trim(), texto); setTitulo(''); setTexto(''); setColando(false) }}>Adicionar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
