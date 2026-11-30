import { supabase } from './supabase'

// ---------- diárias ----------

export interface DiariaPorFuncao {
  funcao: string
  qtd: number
  valor: number
}

export interface DiariaPorMotivo {
  motivo: string
  qtd: number
  valor: number
}

export interface DiariaDetalhe {
  id: string
  data: string
  faltante: string
  motivo: string
  cobriu: string
  valor: number | null
  status: string
}

export interface ResumoDiarias {
  total: number
  valorTotal: number
  porFuncao: DiariaPorFuncao[]
  porMotivo: DiariaPorMotivo[]
  recentes: DiariaDetalhe[]
}

// Funcao "que mais gera diaria" e a funcao de quem faltou (faltante_id),
// nao de quem cobriu -- e a ausencia dela que obriga pagar a diaria.
export async function buscarResumoDiarias(
  unidadeId: string,
  empresaId: string,
  inicio: string,
  fim: string,
): Promise<ResumoDiarias> {
  const [{ data: diarias, error }, { data: colaboradores }, { data: funcoes }, { data: motivos }] = await Promise.all([
    supabase
      .from('diaria')
      .select('id, data, faltante_id, faltante_nome, motivo_id, cobriu_id, cobriu_nome, valor, status')
      .eq('unidade_id', unidadeId)
      .neq('status', 'Cancelado')
      .gte('data', inicio)
      .lte('data', fim),
    supabase.from('colaborador').select('id, nome, funcao_id').eq('unidade_id', unidadeId),
    supabase.from('cat_funcao').select('id, nome').eq('empresa_id', empresaId),
    supabase.from('cat_motivo_ausencia').select('id, nome').eq('empresa_id', empresaId),
  ])
  if (error) throw error

  const mapaColaborador = new Map((colaboradores ?? []).map((c) => [c.id, c]))
  const mapaFuncao = new Map((funcoes ?? []).map((f) => [f.id, f.nome]))
  const mapaMotivo = new Map((motivos ?? []).map((m) => [m.id, m.nome]))

  const porFuncaoMap = new Map<string, DiariaPorFuncao>()
  const porMotivoMap = new Map<string, DiariaPorMotivo>()
  const recentes: DiariaDetalhe[] = []
  let valorTotal = 0

  for (const d of diarias ?? []) {
    const valor = d.valor ?? 0
    valorTotal += valor

    const colaborador = d.faltante_id ? mapaColaborador.get(d.faltante_id) : undefined
    const nomeFuncao = (colaborador?.funcao_id && mapaFuncao.get(colaborador.funcao_id)) || 'Sem função'
    if (!porFuncaoMap.has(nomeFuncao)) porFuncaoMap.set(nomeFuncao, { funcao: nomeFuncao, qtd: 0, valor: 0 })
    const regFuncao = porFuncaoMap.get(nomeFuncao)!
    regFuncao.qtd += 1
    regFuncao.valor += valor

    const nomeMotivo = (d.motivo_id && mapaMotivo.get(d.motivo_id)) || 'Sem motivo'
    if (!porMotivoMap.has(nomeMotivo)) porMotivoMap.set(nomeMotivo, { motivo: nomeMotivo, qtd: 0, valor: 0 })
    const regMotivo = porMotivoMap.get(nomeMotivo)!
    regMotivo.qtd += 1
    regMotivo.valor += valor

    recentes.push({
      id: d.id,
      data: d.data,
      faltante: colaborador?.nome ?? d.faltante_nome ?? '—',
      motivo: nomeMotivo,
      cobriu: (d.cobriu_id && mapaColaborador.get(d.cobriu_id)?.nome) || d.cobriu_nome || '—',
      valor: d.valor,
      status: d.status,
    })
  }

  recentes.sort((a, b) => b.data.localeCompare(a.data))

  return {
    total: diarias?.length ?? 0,
    valorTotal,
    porFuncao: [...porFuncaoMap.values()].sort((a, b) => b.qtd - a.qtd),
    porMotivo: [...porMotivoMap.values()].sort((a, b) => b.qtd - a.qtd),
    recentes: recentes.slice(0, 15),
  }
}

// ---------- contas fixas ----------

export interface ContaFixa {
  descricao: string
  categoria: string
  valor: number
  recorrente: boolean
}

export interface ResumoContasFixas {
  total: number
  linhas: ContaFixa[]
}

export async function buscarContasFixas(unidadeId: string, empresaId: string, competencia: string): Promise<ResumoContasFixas> {
  const [{ data: lancamentos, error }, { data: categorias }] = await Promise.all([
    supabase
      .from('custo_lancamento')
      .select('descricao, categoria_id, valor, recorrente')
      .eq('unidade_id', unidadeId)
      .eq('competencia', competencia)
      .eq('tipo', 'Fixo'),
    supabase.from('cat_categoria_custo').select('id, nome').eq('empresa_id', empresaId),
  ])
  if (error) throw error

  const mapaCategoria = new Map((categorias ?? []).map((c) => [c.id, c.nome]))
  const linhas = (lancamentos ?? []).map((l) => ({
    descricao: l.descricao,
    categoria: (l.categoria_id && mapaCategoria.get(l.categoria_id)) || 'Sem categoria',
    valor: l.valor,
    recorrente: l.recorrente,
  }))

  return { total: linhas.reduce((acc, l) => acc + l.valor, 0), linhas }
}

// ---------- ponto ----------

export interface ResumoPonto {
  ativos: number
  lancados: number
  comDivergencia: number
}

function temDivergencia(valor: string | null): boolean {
  if (!valor) return false
  return valor.replace('-', '') !== '00:00:00'
}

export async function buscarResumoPonto(unidadeId: string, competencia: string): Promise<ResumoPonto> {
  const [{ count: ativos }, { data: pontos, error }] = await Promise.all([
    supabase.from('colaborador').select('id', { count: 'exact', head: true }).eq('unidade_id', unidadeId).eq('ativo', true),
    supabase.from('ponto_competencia').select('divergencia').eq('unidade_id', unidadeId).eq('competencia', competencia),
  ])
  if (error) throw error

  return {
    ativos: ativos ?? 0,
    lancados: pontos?.length ?? 0,
    comDivergencia: (pontos ?? []).filter((p) => temDivergencia(p.divergencia)).length,
  }
}
