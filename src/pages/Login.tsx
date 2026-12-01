import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'

export function Login() {
  const { session, vinculos, carregando, entrar } = useAuth()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  if (!carregando && session && vinculos.length > 0) {
    return <Navigate to="/" replace />
  }

  // Autenticou certo, mas esse usuario nao tem nenhum vinculo em
  // usuario_unidade -- sem isso o form so ficaria parado, sem dizer por que.
  const semVinculo = !carregando && session && vinculos.length === 0

  async function handleSubmit(evento: FormEvent) {
    evento.preventDefault()
    setErro(null)
    setEnviando(true)
    const { erro } = await entrar(email, senha)
    setEnviando(false)
    if (erro) setErro('E-mail ou senha invalidos.')
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden">
      <div className="fundo-aurora">
        <div className="aurora-extra" />
      </div>
      <div className="fundo-grao" />
      <div className="grade-tecnica absolute inset-0 opacity-40" />

      <form
        onSubmit={handleSubmit}
        className="cartao-vidro animar-entrada relative w-full max-w-sm rounded-2xl p-8 shadow-2xl"
      >
        <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-sm font-semibold text-white shadow-[0_0_20px_rgba(168,85,247,0.45)]">
          RH
        </span>
        <h1 className="mb-1 text-xl font-semibold text-slate-50">Entrar</h1>
        <p className="mb-6 text-sm text-slate-500">Sistema RH/DP + Almoxarifado</p>

        <label className="mb-1 block text-sm text-slate-300" htmlFor="email">
          E-mail
        </label>
        <input
          id="email"
          type="email"
          required
          value={email}
          onChange={(evento) => setEmail(evento.target.value)}
          className="mb-4 w-full rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-fuchsia-400 focus:outline-none focus:ring-1 focus:ring-fuchsia-400"
        />

        <label className="mb-1 block text-sm text-slate-300" htmlFor="senha">
          Senha
        </label>
        <input
          id="senha"
          type="password"
          required
          value={senha}
          onChange={(evento) => setSenha(evento.target.value)}
          className="mb-4 w-full rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-fuchsia-400 focus:outline-none focus:ring-1 focus:ring-fuchsia-400"
        />

        {erro && <p className="mb-4 text-sm text-red-400">{erro}</p>}
        {semVinculo && (
          <p className="mb-4 text-sm text-amber-400">
            Esse usuário não tem acesso a nenhuma unidade cadastrada. Fale com quem administra o sistema.
          </p>
        )}

        <button
          type="submit"
          disabled={enviando}
          className="w-full rounded-lg bg-gradient-to-r from-violet-500 to-fuchsia-500 py-2 text-sm font-semibold text-white shadow-[0_0_18px_rgba(168,85,247,0.35)] transition hover:from-violet-400 hover:to-fuchsia-400 disabled:opacity-60 disabled:shadow-none"
        >
          {enviando ? 'Entrando...' : 'Entrar'}
        </button>
      </form>
    </div>
  )
}
