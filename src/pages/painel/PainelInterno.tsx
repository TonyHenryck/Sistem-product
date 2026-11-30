import { useEffect, useState, type ReactNode } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useAuth } from '../../auth/useAuth'
import { IconeAlerta, IconeCalendario, IconeCarteira, IconeDinheiro, IconePessoas, IconeRelogio } from '../../components/icons'
import { useContagemAnimada } from '../../hooks/useContagemAnimada'
import { buscarIndicadoresFaltas, intervaloPeriodo, type PeriodoIndicador } from '../../lib/painel'
import {
  buscarContasFixas,
  buscarResumoDiarias,
  buscarResumoPonto,
  type ResumoContasFixas,
  type ResumoDiarias,
  type ResumoPonto,
} from '../../lib/painelInterno'
import { mensagemErro } from '../../utils/erro'
import { formatarData } from '../../utils/data'
import { formatarMoeda } from '../../utils/moeda'

const OPCOES_PERIODO: { valor: PeriodoIndicador; rotulo: string }[] = [
  { valor: 'mes', rotulo: 'Mês atual' },
  { valor: '3m', rotulo: 'Últimos 3 meses' },
  { valor: '6m', rotulo: 'Últimos 6 meses' },
]

function competenciaAtual(): string {
  const hoje = new Date()
  return `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}`
}

function Card({
  titulo,
  valor,
  sub,
  alerta,
  icone,
  atraso = 0,
}: {
  titulo: string
  valor: string | number
  sub?: string
  alerta?: boolean
  icone?: ReactNode
  atraso?: number
}) {
  const animado = useContagemAnimada(typeof valor === 'number' ? valor : 0)
  const cor = alerta ? '#f87171' : '#a855f7'
  return (
    <div
      className="animar-entrada relative overflow-hidden rounded-xl border border-white/10 bg-slate-900/60 p-4 shadow-[0_8px_30px_-16px_rgba(168,85,247,0.35)] backdrop-blur-xl transition-transform hover:-translate-y-0.5"
      style={{ animationDelay: `${atraso}ms` }}
    >
      <div className="absolute inset-x-0 top-0 h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${cor}, transparent)` }} />
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-400">{titulo}</p>
        {icone && (
          <span className="flex h-7 w-7 items-center justify-center rounded-lg" style={{ backgroundColor: `${cor}22`, color: cor }}>
            {icone}
          </span>
        )}
      </div>
      <p
        className={`mt-2 text-2xl font-semibold tabular-nums ${alerta ? 'text-red-400' : 'text-slate-50'}`}
        style={!alerta ? { textShadow: `0 0 24px ${cor}40` } : undefined}
      >
        {typeof valor === 'number' ? animado : valor}
      </p>
      {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
    </div>
  )
}

function Painel({ titulo, children, atraso = 0 }: { titulo: string; children: ReactNode; atraso?: number }) {
  return (
    <div className="animar-entrada rounded-xl border border-white/10 bg-slate-900/60 p-4 backdrop-blur-xl" style={{ animationDelay: `${atraso}ms` }}>
      <p className="mb-3 text-sm font-medium text-slate-300">{titulo}</p>
      {children}
    </div>
  )
}

const ESTILO_TOOLTIP = {
  contentStyle: { backgroundColor: '#0b1220', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 },
  labelStyle: { color: '#94a3b8' },
  itemStyle: { color: '#e2e8f0' },
  cursor: { fill: 'rgba(255,255,255,0.05)' },
}

export function PainelInterno() {
  const { vinculos } = useAuth()
  const unidade = vinculos[0]?.unidade

  const [periodo, setPeriodo] = useState<PeriodoIndicador>('mes')

  const [resumoDiarias, setResumoDiarias] = useState<ResumoDiarias | null>(null)
  const [indicadoresFaltas, setIndicadoresFaltas] = useState<Awaited<ReturnType<typeof buscarIndicadoresFaltas>> | null>(null)
  const [contasFixas, setContasFixas] = useState<ResumoContasFixas | null>(null)
  const [resumoPonto, setResumoPonto] = useState<ResumoPonto | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState<string | null>(null)

  useEffect(() => {
    if (!unidade) return
    const { inicio, fim } = intervaloPeriodo(periodo)
    const competencia = competenciaAtual()

    setCarregando(true)
    setErro(null)
    Promise.all([
      buscarResumoDiarias(unidade.id, unidade.empresa_id, inicio, fim),
      buscarIndicadoresFaltas(unidade.id, unidade.empresa_id, inicio, fim),
      buscarContasFixas(unidade.id, unidade.empresa_id, competencia),
      buscarResumoPonto(unidade.id, competencia),
    ])
      .then(([diarias, faltas, contas, ponto]) => {
        setResumoDiarias(diarias)
        setIndicadoresFaltas(faltas)
        setContasFixas(contas)
        setResumoPonto(ponto)
      })
      .catch((e) => setErro(mensagemErro(e, 'Erro ao carregar o controle interno.')))
      .finally(() => setCarregando(false))
  }, [unidade, periodo])

  const injustificadas = indicadoresFaltas?.porFuncao.reduce((acc, f) => acc + f.porTipo['Falta injustificada'], 0) ?? 0
  const justificadas =
    indicadoresFaltas?.porFuncao.reduce((acc, f) => acc + f.porTipo['Atestado médico'] + f.porTipo['Falta abonada'], 0) ?? 0

  if (carregando) return <p className="text-slate-400">Carregando...</p>

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-lg font-semibold text-slate-100">Controle interno</h1>
        <select
          value={periodo}
          onChange={(e) => setPeriodo(e.target.value as PeriodoIndicador)}
          className="rounded border border-white/10 bg-slate-900/60 px-2 py-1 text-sm text-slate-300 backdrop-blur-xl focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"
        >
          {OPCOES_PERIODO.map((o) => (
            <option key={o.valor} value={o.valor} className="bg-slate-900">
              {o.rotulo}
            </option>
          ))}
        </select>
      </div>
      <p className="mb-6 text-xs text-slate-500">
        Diárias e faltas seguem o período acima. Contas fixas e ponto são sempre da competência atual.
      </p>

      {erro && <p className="mb-4 rounded border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">{erro}</p>}

      <p className="mb-2 text-sm font-medium text-slate-300">Diárias</p>
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card titulo="Diárias no período" valor={resumoDiarias?.total ?? 0} icone={IconeCalendario} atraso={0} />
        <Card titulo="Valor pago" valor={formatarMoeda(resumoDiarias?.valorTotal ?? 0)} icone={IconeDinheiro} atraso={60} />
        <Card
          titulo="Função que mais gera diária"
          valor={resumoDiarias?.porFuncao[0]?.funcao ?? '—'}
          sub={resumoDiarias?.porFuncao[0] ? `${resumoDiarias.porFuncao[0].qtd} diária(s)` : undefined}
          icone={IconePessoas}
          atraso={120}
        />
        <Card
          titulo="Motivo mais comum"
          valor={resumoDiarias?.porMotivo[0]?.motivo ?? '—'}
          sub={resumoDiarias?.porMotivo[0] ? `${resumoDiarias.porMotivo[0].qtd} diária(s)` : undefined}
          icone={IconeAlerta}
          atraso={180}
        />
      </div>

      <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        <Painel titulo="Diárias por função (de quem faltou)" atraso={220}>
          {!resumoDiarias || resumoDiarias.porFuncao.length === 0 ? (
            <p className="text-sm text-slate-500">Sem diárias no período.</p>
          ) : (
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer>
                <BarChart data={resumoDiarias.porFuncao} margin={{ left: 8, right: 8, bottom: 8 }}>
                  <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="funcao" tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 11 }} interval={0} angle={-20} textAnchor="end" height={60} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 12 }} width={32} allowDecimals={false} />
                  <Tooltip {...ESTILO_TOOLTIP} formatter={(v, nome) => (nome === 'valor' ? formatarMoeda(Number(v)) : v)} />
                  <Bar dataKey="qtd" name="Diárias" fill="#a855f7" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Painel>

        <Painel titulo="Diárias por motivo" atraso={260}>
          {!resumoDiarias || resumoDiarias.porMotivo.length === 0 ? (
            <p className="text-sm text-slate-500">Sem diárias no período.</p>
          ) : (
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer>
                <BarChart data={resumoDiarias.porMotivo} margin={{ left: 8, right: 8, bottom: 8 }}>
                  <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="motivo" tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 11 }} interval={0} angle={-20} textAnchor="end" height={60} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 12 }} width={32} allowDecimals={false} />
                  <Tooltip {...ESTILO_TOOLTIP} />
                  <Bar dataKey="qtd" name="Diárias" fill="#a855f7" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Painel>
      </div>

      <div className="animar-entrada mb-6 overflow-x-auto rounded-xl border border-white/10 bg-slate-900/60 backdrop-blur-xl">
        <p className="px-4 pt-4 text-sm font-medium text-slate-300">Diárias recentes</p>
        <table className="mt-3 w-full text-sm">
          <thead>
            <tr className="border-b border-white/10 text-left text-slate-500">
              <th className="px-3 py-2 font-medium">Data</th>
              <th className="px-3 py-2 font-medium">Quem faltou</th>
              <th className="px-3 py-2 font-medium">Motivo</th>
              <th className="px-3 py-2 font-medium">Quem foi (cobriu)</th>
              <th className="px-3 py-2 font-medium">Valor</th>
              <th className="px-3 py-2 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {(!resumoDiarias || resumoDiarias.recentes.length === 0) && (
              <tr>
                <td colSpan={6} className="px-3 py-4 text-center text-slate-500">
                  Nenhuma diária no período.
                </td>
              </tr>
            )}
            {resumoDiarias?.recentes.map((d) => (
              <tr key={d.id} className="border-b border-white/5 last:border-0">
                <td className="px-3 py-2">{formatarData(d.data)}</td>
                <td className="px-3 py-2">{d.faltante}</td>
                <td className="px-3 py-2 text-slate-400">{d.motivo}</td>
                <td className="px-3 py-2 text-slate-400">{d.cobriu}</td>
                <td className="px-3 py-2 text-slate-400">{formatarMoeda(d.valor)}</td>
                <td className="px-3 py-2 text-slate-400">{d.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mb-2 text-sm font-medium text-slate-300">Faltas</p>
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card titulo="Total de faltas" valor={indicadoresFaltas?.ranking.reduce((acc, r) => acc + r.total, 0) ?? 0} icone={IconeAlerta} atraso={0} />
        <Card titulo="Injustificadas" valor={injustificadas} alerta={injustificadas > 0} icone={IconeAlerta} atraso={60} />
        <Card titulo="Justificadas" valor={justificadas} sub="Atestado + falta abonada" icone={IconeCalendario} atraso={120} />
        <Card
          titulo="Colaborador com mais faltas"
          valor={indicadoresFaltas?.ranking[0]?.nome ?? '—'}
          sub={indicadoresFaltas?.ranking[0] ? `${indicadoresFaltas.ranking[0].total} falta(s)` : undefined}
          icone={IconePessoas}
          atraso={180}
        />
      </div>

      <div className="mb-6">
        <Painel titulo="Faltas por função" atraso={220}>
          {!indicadoresFaltas || indicadoresFaltas.porFuncao.length === 0 ? (
            <p className="text-sm text-slate-500">Sem faltas no período.</p>
          ) : (
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer>
                <BarChart data={indicadoresFaltas.porFuncao} margin={{ left: 8, right: 8, bottom: 8 }}>
                  <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="funcao" tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 11 }} interval={0} angle={-20} textAnchor="end" height={60} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 12 }} width={32} allowDecimals={false} />
                  <Tooltip {...ESTILO_TOOLTIP} />
                  <Bar dataKey="total" name="Faltas" fill="#a855f7" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Painel>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div>
          <p className="mb-2 text-sm font-medium text-slate-300">Contas fixas — competência atual</p>
          <div className="mb-3 grid grid-cols-1">
            <Card titulo="Total de contas fixas" valor={formatarMoeda(contasFixas?.total ?? 0)} icone={IconeCarteira} atraso={0} />
          </div>
          <div className="animar-entrada overflow-x-auto rounded-xl border border-white/10 bg-slate-900/60 backdrop-blur-xl">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left text-slate-500">
                  <th className="px-3 py-2 font-medium">Descrição</th>
                  <th className="px-3 py-2 font-medium">Categoria</th>
                  <th className="px-3 py-2 font-medium">Valor</th>
                </tr>
              </thead>
              <tbody>
                {(!contasFixas || contasFixas.linhas.length === 0) && (
                  <tr>
                    <td colSpan={3} className="px-3 py-4 text-center text-slate-500">
                      Nenhuma conta fixa lançada neste mês.
                    </td>
                  </tr>
                )}
                {contasFixas?.linhas.map((c, i) => (
                  <tr key={i} className="border-b border-white/5 last:border-0">
                    <td className="px-3 py-2">{c.descricao}</td>
                    <td className="px-3 py-2 text-slate-400">{c.categoria}</td>
                    <td className="px-3 py-2 text-slate-400">{formatarMoeda(c.valor)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-slate-300">Ponto — competência atual</p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Card
              titulo="Conferência de ponto"
              valor={`${resumoPonto?.lancados ?? 0}/${resumoPonto?.ativos ?? 0}`}
              sub="Lançados dos colaboradores ativos"
              icone={IconeRelogio}
              atraso={0}
            />
            <Card
              titulo="Com divergência"
              valor={resumoPonto?.comDivergencia ?? 0}
              sub="Sistema x conferido diferente"
              alerta={(resumoPonto?.comDivergencia ?? 0) > 0}
              icone={IconeRelogio}
              atraso={60}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
