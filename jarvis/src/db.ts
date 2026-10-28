// Tudo local: IndexedDB no navegador. Nada sai do aparelho.
const NOME = 'jarvis'
const STORES = ['livros', 'marcas', 'arquivos'] as const
type Store = (typeof STORES)[number]

let aberto: Promise<IDBDatabase> | null = null

function abrir(): Promise<IDBDatabase> {
  if (!aberto) {
    aberto = new Promise((res, rej) => {
      const req = indexedDB.open(NOME, 1)
      req.onupgradeneeded = () => {
        for (const s of STORES) if (!req.result.objectStoreNames.contains(s)) req.result.createObjectStore(s, { keyPath: 'id' })
      }
      req.onsuccess = () => res(req.result)
      req.onerror = () => rej(req.error)
    })
  }
  return aberto
}

async function tx<T>(store: Store, modo: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await abrir()
  return new Promise((res, rej) => {
    const r = fn(db.transaction(store, modo).objectStore(store))
    r.onsuccess = () => res(r.result)
    r.onerror = () => rej(r.error)
  })
}

export const todos = <T,>(s: Store) => tx<T[]>(s, 'readonly', (o) => o.getAll() as IDBRequest<T[]>)
export const pegar = <T,>(s: Store, id: string) => tx<T | undefined>(s, 'readonly', (o) => o.get(id) as IDBRequest<T | undefined>)
export const gravar = <T extends { id: string }>(s: Store, v: T) => tx(s, 'readwrite', (o) => o.put(v))
export const remover = (s: Store, id: string) => tx(s, 'readwrite', (o) => o.delete(id))

export async function removerMarcasDoLivro(livroId: string) {
  const db = await abrir()
  const ms = (await todos<{ id: string; livroId: string }>('marcas')).filter((m) => m.livroId === livroId)
  await new Promise<void>((res, rej) => {
    const t = db.transaction('marcas', 'readwrite')
    ms.forEach((m) => t.objectStore('marcas').delete(m.id))
    t.oncomplete = () => res()
    t.onerror = () => rej(t.error)
  })
}
