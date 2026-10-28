import { useCallback, useEffect, useRef, useState } from 'react'
import { Biblioteca } from './Biblioteca'
import { gravar, remover, removerMarcasDoLivro, todos } from './db'
import { gerarBackup, markdownDoLivro, markdownGeral, restaurarBackup } from './exportar'
import { importarArquivo, livroDeTexto } from './importar'
import { LeitorPdf } from './LeitorPdf'
import { LeitorTexto } from './LeitorTexto'
import { Painel } from './Painel'
import { Revisao } from './Revisao'
import type { Livro, Local, Marca } from './types'
import { baixar, formatarData, nomeArquivo, novoId } from './util'

type Tela = 'biblioteca' | 'leitor' | 'revisao'

const lerPref = <T,>(k: string, padrao: T): T => {
  try {
    const v = localStorage.getItem(k)
    return v ? (JSON.parse(v) as T) : padrao
  } catch {
    return padrao
  }
}
const salvarPref = (k: string, v: unknown) => {
  try {
    localStorage.setItem(k, JSON.stringify(v))
  } catch {
    /* sem armazenamento local */
  }
}

export default function App() {
  const [livros, setLivros] = useState<Livro[]>([])
  const [marcas, setMarcas] = useState<Marca[]>([])
  const [pronto, setPronto] = useState(false)
  const [tela, setTela] = useState<Tela>('biblioteca')
  const [livroId, setLivroId] = useState<string | null>(null)
  const [ativaId, setAtivaId] = useState<string | null>(null)
  const [irPara, setIrPara] = useState<{ id: string; n: number } | null>(null)
  const [ocupado, setOcupado] = useState(false)
  const [aviso, setAviso] = useState('')
  const [painelAberto, setPainelAberto] = useState(false)
  const [tamanho, setTamanho] = useState(lerPref('tamanho', 19))
  const [zoom, setZoom] = useState(lerPref('zoom', 1))
  const restaurar = useRef<HTMLInputElement>(null)
  const avisoT = useRef<number>(0)

  const avisar = useCallback((msg: string) => {
    setAviso(msg)
    clearTimeout(avisoT.current)
    if (msg) avisoT.current = window.setTimeout(() => setAviso(''), 3500)
  }, [])

  useEffect(() => {
    Promise.all([todos<Livro>('livros'), todos<Marca>('marcas')])
      .then(([l, m]) => {
        setLivros(l.sort((a, b) => b.criadoEm - a.criadoEm))
        setMarcas(m)
      })
      .catch(() => avisar('Não consegui abrir o armazenamento local do navegador.'))
      .finally(() => setPronto(true))
  }, [avisar])

  const livro = livros.find((l) => l.id === livroId) ?? null
  const marcasDoLivro = marcas.filter((m) => m.livroId === livroId)

  const atualizarLivro = useCallback((id: string, patch: Partial<Livro>) => {
    setLivros((ls) =>
      ls.map((l) => {
        if (l.id !== id) return l
        const novo = { ...l, ...patch }
        gravar('livros', novo)
        return novo
      })
    )
  }, [])

  const abrir = (id: string, marcaId?: string) => {
    setLivroId(id)
    setTela('leitor')
    setPainelAberto(false)
    if (marcaId) {
      setAtivaId(marcaId)
      setIrPara({ id: marcaId, n: Date.now() })
    } else setAtivaId(null)
  }

  const importar = async (fs: File[]) => {
    if (!fs.length) return
    setOcupado(true)
    const novos: Livro[] = []
    for (const f of fs) {
      try {
        novos.push(await importarArquivo(f))
      } catch (e) {
        avisar((e as Error).message)
      }
    }
    if (novos.length) {
      setLivros((ls) => [...novos, ...ls])
      if (novos.length === 1) abrir(novos[0].id)
      else avisar(`${novos.length} arquivos adicionados.`)
    }
    setOcupado(false)
  }

  const colar = async (titulo: string, texto: string) => {
    try {
      const l = livroDeTexto(titulo, texto)
      await gravar('livros', l)
      setLivros((ls) => [l, ...ls])
      abrir(l.id)
    } catch (e) {
      avisar((e as Error).message)
    }
  }

  const apagar = async (id: string) => {
    const l = livros.find((x) => x.id === id)
    if (!l || !confirm(`Apagar "${l.titulo}" e todas as marcações dele?`)) return
    await removerMarcasDoLivro(id)
    await remover('arquivos', id)
    await remover('livros', id)
    setMarcas((ms) => ms.filter((m) => m.livroId !== id))
    setLivros((ls) => ls.filter((x) => x.id !== id))
    if (livroId === id) setLivroId(null)
  }

  const criarMarca = useCallback(
    (local: Local, trecho: string, tema: string) => {
      if (!livroId) return
      const m: Marca = { id: novoId(), livroId, tema, nota: '', trecho, local, criadoEm: Date.now() }
      gravar('marcas', m)
      setMarcas((ms) => [...ms, m])
      setAtivaId(m.id)
      setPainelAberto(true)
    },
    [livroId]
  )

  const mudarMarca = useCallback((id: string, patch: Partial<Marca>) => {
    setMarcas((ms) =>
      ms.map((m) => {
        if (m.id !== id) return m
        const novo = { ...m, ...patch }
        gravar('marcas', novo)
        return novo
      })
    )
  }, [])

  const removerMarca = useCallback((id: string) => {
    remover('marcas', id)
    setMarcas((ms) => ms.filter((m) => m.id !== id))
    setAtivaId((a) => (a === id ? null : a))
  }, [])

  const ativar = useCallback((id: string) => {
    setAtivaId(id)
    setIrPara({ id, n: Date.now() })
  }, [])

  const onPos = useCallback(
    (pos: number) => {
      if (livroId) atualizarLivro(livroId, { pos })
    },
    [livroId, atualizarLivro]
  )

  const fazerBackup = async () => baixar(`jarvis-backup-${formatarData(Date.now()).replace(/\//g, '-')}.json`, await gerarBackup(), 'application/json')
  const fazerRestauro = async (f?: File) => {
    if (!f) return
    try {
      const n = await restaurarBackup(await f.text())
      const [l, m] = await Promise.all([todos<Livro>('livros'), todos<Marca>('marcas')])
      setLivros(l.sort((a, b) => b.criadoEm - a.criadoEm))
      setMarcas(m)
      avisar(`Backup restaurado (${n} leituras).`)
    } catch (e) {
      avisar((e as Error).message)
    }
  }

  const mudarTamanho = (d: number) => {
    const v = Math.min(30, Math.max(14, tamanho + d))
    setTamanho(v)
    salvarPref('tamanho', v)
  }
  const mudarZoom = (d: number) => {
    const v = Math.min(2, Math.max(0.5, +(zoom + d).toFixed(2)))
    setZoom(v)
    salvarPref('zoom', v)
  }

  if (!pronto) return <div className="vazio">Carregando…</div>

  return (
    <div className="app">
      <header className="topo">
        <span className="marca" onClick={() => setTela('biblioteca')}><i className="orbe pequeno" /> Jarvis</span>
        <nav>
          <button className={tela === 'biblioteca' ? 'on' : ''} onClick={() => setTela('biblioteca')}>Biblioteca</button>
          {livro && <button className={tela === 'leitor' ? 'on' : ''} onClick={() => setTela('leitor')}>Lendo</button>}
          <button className={tela === 'revisao' ? 'on' : ''} onClick={() => setTela('revisao')}>Revisão</button>
        </nav>
        <div className="topo-acoes">
          {tela === 'leitor' && livro && (
            <>
              {livro.tipo === 'pdf' ? (
                <span className="grupo"><button onClick={() => mudarZoom(-0.1)}>−</button><span>{Math.round(zoom * 100)}%</span><button onClick={() => mudarZoom(0.1)}>+</button></span>
              ) : (
                <span className="grupo"><button onClick={() => mudarTamanho(-1)}>A−</button><button onClick={() => mudarTamanho(1)}>A+</button></span>
              )}
              <button onClick={() => baixar(nomeArquivo(livro.titulo) + '.md', markdownDoLivro(livro, marcas), 'text/markdown')}>Exportar .md</button>
              <button className="so-movel" onClick={() => setPainelAberto((v) => !v)}>Notas · {marcasDoLivro.length}</button>
            </>
          )}
          {tela !== 'leitor' && (
            <>
              {tela === 'revisao' && <button onClick={() => baixar('jarvis-caderno.md', markdownGeral(livros, marcas), 'text/markdown')}>Exportar tudo</button>}
              <button onClick={fazerBackup}>Backup</button>
              <button onClick={() => restaurar.current?.click()}>Restaurar</button>
              <input ref={restaurar} type="file" accept=".json" hidden onChange={(e) => { fazerRestauro(e.target.files?.[0]); e.target.value = '' }} />
            </>
          )}
        </div>
      </header>

      <main className={'corpo' + (tela === 'leitor' ? ' com-painel' : '') + (painelAberto ? ' painel-aberto' : '')}>
        {tela === 'biblioteca' && (
          <Biblioteca livros={livros} marcas={marcas} ocupado={ocupado} onAbrir={abrir} onArquivos={importar} onColar={colar} onRenomear={(id, titulo) => atualizarLivro(id, { titulo })} onApagar={apagar} />
        )}
        {tela === 'revisao' && <Revisao livros={livros} marcas={marcas} onAbrir={abrir} />}
        {tela === 'leitor' && livro && (
          <>
            <div className="leitor-area">
              <div className="leitor-titulo"><strong>{livro.titulo}</strong>{livro.autor && <span> · {livro.autor}</span>}</div>
              {livro.tipo === 'pdf' ? (
                <LeitorPdf key={livro.id} livro={livro} marcas={marcasDoLivro} ativaId={ativaId} irPara={irPara} zoom={zoom} onCriar={criarMarca} onAtiva={ativar} onPos={onPos} />
              ) : (
                <LeitorTexto key={livro.id} livro={livro} marcas={marcasDoLivro} ativaId={ativaId} irPara={irPara} tamanho={tamanho} onCriar={criarMarca} onAtiva={ativar} onPos={onPos} avisar={avisar} />
              )}
            </div>
            <Painel livro={livro} marcas={marcasDoLivro} ativaId={ativaId} onAtiva={ativar} onMudar={mudarMarca} onRemover={removerMarca} onResumo={(resumo) => atualizarLivro(livro.id, { resumo })} />
          </>
        )}
      </main>
      {aviso && <div className="aviso">{aviso}</div>}
    </div>
  )
}
