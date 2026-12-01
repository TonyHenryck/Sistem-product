import { Outlet } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'
import { Sidebar } from './Sidebar'

function saudacao(): string {
  const hora = new Date().getHours()
  if (hora < 12) return 'Bom dia'
  if (hora < 18) return 'Boa tarde'
  return 'Boa noite'
}

export function AppLayout() {
  const { vinculos, nomeUsuario, sair } = useAuth()
  const nomeUnidade = vinculos[0]?.unidade.nome ?? ''
  const primeiroNome = nomeUsuario?.split(' ')[0]

  return (
    <div className="relative flex h-screen overflow-hidden">
      <div className="fundo-aurora">
        <div className="aurora-extra" />
      </div>
      <div className="fundo-grao" />

      <Sidebar />

      <div className="relative z-10 flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-white/10 bg-gradient-to-r from-slate-900/70 via-slate-900/60 to-slate-900/70 px-6 backdrop-blur-2xl">
          <span className="flex items-center gap-2 text-sm font-medium text-slate-200">
            <span className="h-1.5 w-1.5 animar-pulso rounded-full bg-fuchsia-400 shadow-[0_0_8px_2px_rgba(217,70,239,0.55)]" />
            {primeiroNome ? `${saudacao()}, ${primeiroNome}` : nomeUnidade}
            {primeiroNome && nomeUnidade && <span className="text-slate-500">· {nomeUnidade}</span>}
          </span>
          <div className="flex items-center gap-3">
            <button onClick={sair} className="text-sm text-slate-400 hover:text-white">
              Sair
            </button>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-xs font-semibold text-white shadow-[0_0_14px_rgba(168,85,247,0.4)]">
              {primeiroNome?.slice(0, 2).toUpperCase() ?? 'RH'}
            </span>
          </div>
        </header>

        <main className="grade-tecnica flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
