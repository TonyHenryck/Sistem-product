import { todos, gravar } from './db'
import { TEMAS, temaPorId } from './temas'
import type { Arquivo, Livro, Marca } from './types'
import { compararMarcas, descreverLocal, formatarData } from './util'

export function markdownDoLivro(l: Livro, marcas: Marca[]): string {
  const titulos = l.capitulos?.map((c) => c.titulo)
  let md = `# ${l.titulo}\n\n`
  if (l.autor) md += `_${l.autor}_\n\n`
  md += `## Resumo e análise\n\n${l.resumo.trim() || '_(sem anotações)_'}\n\n## Marcações\n\n`
  const ms = marcas.filter((m) => m.livroId === l.id).sort(compararMarcas)
  for (const t of TEMAS) {
    const doTema = ms.filter((m) => m.tema === t.id)
    if (!doTema.length) continue
    md += `### ${t.nome}\n\n`
    for (const m of doTema) {
      md += `> ${m.trecho.replace(/\n+/g, ' ')}\n>\n> — ${descreverLocal(m, titulos)}\n\n${m.nota.trim() ? m.nota.trim() + '\n\n' : ''}`
    }
  }
  return md
}

export function markdownGeral(livros: Livro[], marcas: Marca[]): string {
  return `# Caderno Jarvis — ${formatarData(Date.now())}\n\n` + livros.map((l) => markdownDoLivro(l, marcas).replace(/^# /m, '## ').replace(/^(#{2,3}) /gm, '#$1 ')).join('\n---\n\n')
}

const paraB64 = (b: Blob) =>
  new Promise<string>((res, rej) => {
    const r = new FileReader()
    r.onload = () => res(r.result as string)
    r.onerror = () => rej(r.error)
    r.readAsDataURL(b)
  })

export async function gerarBackup(): Promise<string> {
  const [livros, marcas, arquivos] = await Promise.all([todos<Livro>('livros'), todos<Marca>('marcas'), todos<Arquivo>('arquivos')])
  const arqs = await Promise.all(arquivos.map(async (a) => ({ id: a.id, dados: await paraB64(a.blob) })))
  return JSON.stringify({ app: 'jarvis', versao: 1, livros, marcas, arquivos: arqs })
}

export async function restaurarBackup(texto: string): Promise<number> {
  const d = JSON.parse(texto)
  if (d.app !== 'jarvis') throw new Error('Este arquivo não é um backup do Jarvis.')
  for (const l of d.livros as Livro[]) await gravar('livros', l)
  for (const m of d.marcas as Marca[]) await gravar('marcas', m)
  for (const a of d.arquivos as { id: string; dados: string }[]) {
    await gravar('arquivos', { id: a.id, blob: await (await fetch(a.dados)).blob() })
  }
  return d.livros.length
}

export { temaPorId }
