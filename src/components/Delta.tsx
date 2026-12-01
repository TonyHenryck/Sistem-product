// Selo de variação (▲12% / ▼8%) pros cards de indicador — cor = direção x se
// "subir" é bom ou ruim pra aquela métrica (ex: custo subir é ruim, headcount
// subir é neutro/bom). Nunca cor só por estética: segue a mesma regra
// semântica do resto do sistema (vermelho = alerta, esmeralda = bom).
export function Delta({ valor, subirEBom = true }: { valor: number | null; subirEBom?: boolean }) {
  if (valor == null || !Number.isFinite(valor) || valor === 0) return null

  const subiu = valor > 0
  const bom = subiu === subirEBom
  const cor = bom ? 'text-emerald-400 bg-emerald-500/10' : 'text-red-400 bg-red-500/10'

  return (
    <span className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-xs font-medium ${cor}`}>
      {subiu ? '▲' : '▼'} {Math.abs(Math.round(valor))}%
    </span>
  )
}
