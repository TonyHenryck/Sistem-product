import { useState } from 'react'
import { CatalogoTab } from './CatalogoTab'
import { MovimentosTab } from './MovimentosTab'
import { ContagemTab } from './ContagemTab'
import { RequisicoesTab } from './RequisicoesTab'
import { PedidosTab } from './PedidosTab'
import { PainelTab } from './PainelTab'

type Aba = 'painel' | 'catalogo' | 'movimentos' | 'contagem' | 'requisicoes' | 'pedidos'

const ABAS: { chave: Aba; rotulo: string }[] = [
  { chave: 'painel', rotulo: 'Painel' },
  { chave: 'catalogo', rotulo: 'Catálogo' },
  { chave: 'movimentos', rotulo: 'Movimentos' },
  { chave: 'contagem', rotulo: 'Contagem física' },
  { chave: 'requisicoes', rotulo: 'Requisições' },
  { chave: 'pedidos', rotulo: 'Pedidos (AF)' },
]

export function Almoxarifado() {
  const [aba, setAba] = useState<Aba>('painel')

  return (
    <div>
      <h1 className="mb-4 text-lg font-semibold text-slate-100">Almoxarifado — gêneros alimentícios</h1>

      <div className="mb-4 flex gap-1 border-b border-white/10">
        {ABAS.map((a) => (
          <button
            key={a.chave}
            onClick={() => setAba(a.chave)}
            className={`px-3 py-2 text-sm ${
              aba === a.chave
                ? 'border-b-2 border-slate-100 font-medium text-slate-100'
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            {a.rotulo}
          </button>
        ))}
      </div>

      {aba === 'painel' && <PainelTab />}
      {aba === 'catalogo' && <CatalogoTab />}
      {aba === 'movimentos' && <MovimentosTab />}
      {aba === 'contagem' && <ContagemTab />}
      {aba === 'requisicoes' && <RequisicoesTab />}
      {aba === 'pedidos' && <PedidosTab />}
    </div>
  )
}
