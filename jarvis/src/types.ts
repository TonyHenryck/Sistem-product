export interface Capitulo {
  titulo: string
  paragrafos: string[]
}

export interface Livro {
  id: string
  titulo: string
  autor: string
  tipo: 'texto' | 'pdf' | 'epub'
  criadoEm: number
  capitulos?: Capitulo[]
  paginas?: number
  /** posição de leitura: capítulo (texto/epub) ou página (pdf) */
  pos: number
  resumo: string
}

export type Local =
  | { t: 'txt'; cap: number; par: number; ini: number; fim: number }
  | { t: 'pdf'; pagina: number; rects: [number, number, number, number][] }

export interface Marca {
  id: string
  livroId: string
  tema: string
  nota: string
  trecho: string
  local: Local
  criadoEm: number
}

export interface Arquivo {
  id: string
  blob: Blob
}
