export const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)

/** Data na tela sempre dd/mm/aaaa. */
export function formatarData(ms: number): string {
  const d = new Date(ms)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`
}

export function baixar(nome: string, conteudo: BlobPart, tipo: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([conteudo], { type: tipo }))
  a.download = nome
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

export const nomeArquivo = (s: string) => s.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 60) || 'jarvis'

import type { Marca } from './types'

/** Ordem de leitura: capítulo/página, depois posição dentro dela. */
export function chaveOrdem(m: Marca): number[] {
  return m.local.t === 'txt'
    ? [m.local.cap, m.local.par, m.local.ini]
    : [m.local.pagina, m.local.rects[0]?.[1] ?? 0, m.local.rects[0]?.[0] ?? 0]
}

export function compararMarcas(a: Marca, b: Marca): number {
  const x = chaveOrdem(a)
  const y = chaveOrdem(b)
  for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] - y[i]
  return 0
}

export function descreverLocal(m: Marca, titulosCap?: string[]): string {
  return m.local.t === 'pdf' ? `p. ${m.local.pagina}` : (titulosCap?.[m.local.cap] ?? `cap. ${m.local.cap + 1}`)
}
