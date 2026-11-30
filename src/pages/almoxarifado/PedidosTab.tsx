import { useEffect, useRef, useState, type DragEvent } from 'react'
import { useAuth } from '../../auth/useAuth'
import { listarProdutos, type Produto } from '../../lib/almoxarifado'
import {
  atualizarPedidoCompra,
  criarPedidoCompra,
  excluirPedidoCompra,
  extrairPedidoCompra,
  listarItensPedido,
  listarPedidosCompra,
  type PedidoCompra,
  type PedidoCompraExtraido,
  type PedidoCompraItem,
} from '../../lib/pedidoCompra'
import { formatarData } from '../../utils/data'
import { formatarQtd } from '../../utils/numero'

const inputCls =
  'w-full rounded border border-white/10 px-2 py-1.5 text-sm bg-slate-900 text-slate-100 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400'

const STATUS: PedidoCompra['status'][] = ['Pendente', 'Recebido', 'Conferido', 'Cancelado']

export function PedidosTab() {
  const { vinculos } = useAuth()
  const unidade = vinculos[0]?.unidade

  const [produtos, setProdutos] = useState<Produto[]>([])
  const [pedidos, setPedidos] = useState<PedidoCompra[]>([])
  const [carregando, setCarregando] = useState(true)
  const [selecionado, setSelecionado] = useState<PedidoCompra | null>(null)
  const [itens, setItens] = useState<PedidoCompraItem[]>([])

  const [arrastando, setArrastando] = useState(false)
  const [processandoPdf, setProcessandoPdf] = useState(false)
  const [previa, setPrevia] = useState<PedidoCompraExtraido | null>(null)
  const [escolhasManuais, setEscolhasManuais] = useState<Record<number, string>>({})
  const [importando, setImportando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  const [edicao, setEdicao] = useState({ fornecedor: '', notaFiscal: '', status: 'Pendente' as PedidoCompra['status'], obs: '' })
  const [salvandoEdicao, setSalvandoEdicao] = useState(false)

  const inputPdfRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!unidade) return
    listarProdutos(unidade.empresa_id).then(setProdutos)
    recarregar()
  }, [unidade])

  function recarregar() {
    if (!unidade) return
    setCarregando(true)
    listarPedidosCompra(unidade.id)
      .then(setPedidos)
      .finally(() => setCarregando(false))
  }

  function abrir(p: PedidoCompra) {
    setSelecionado(p)
    setEdicao({
      fornecedor: p.fornecedor ?? '',
      notaFiscal: p.nota_fiscal ?? '',
      status: p.status,
      obs: p.obs ?? '',
    })
    listarItensPedido(p.id).then(setItens)
  }

  async function salvarEdicao() {
    if (!selecionado) return
    setSalvandoEdicao(true)
    setErro(null)
    try {
      await atualizarPedidoCompra(selecionado.id, {
        fornecedor: edicao.fornecedor || null,
        notaFiscal: edicao.notaFiscal || null,
        status: edicao.status,
        obs: edicao.obs || null,
      })
      recarregar()
      setSelecionado({ ...selecionado, ...edicao, fornecedor: edicao.fornecedor || null, nota_fiscal: edicao.notaFiscal || null, obs: edicao.obs || null })
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao salvar.')
    } finally {
      setSalvandoEdicao(false)
    }
  }

  async function excluir(p: PedidoCompra) {
    if (!confirm(`Excluir o pedido ${p.codigo_af}? Isso apaga os itens junto.`)) return
    try {
      await excluirPedidoCompra(p.id)
      if (selecionado?.id === p.id) setSelecionado(null)
      recarregar()
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao excluir.')
    }
  }

  async function processarPdf(arquivo: File | undefined) {
    if (!arquivo) return
    setErro(null)
    setProcessandoPdf(true)
    try {
      const resultado = await extrairPedidoCompra(arquivo, produtos)
      setPrevia(resultado)
      setEscolhasManuais({})
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao ler o PDF.')
    } finally {
      setProcessandoPdf(false)
      if (inputPdfRef.current) inputPdfRef.current.value = ''
    }
  }

  function aoSoltarPdf(e: DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setArrastando(false)
    processarPdf(e.dataTransfer.files?.[0])
  }

  async function confirmarImportacao() {
    if (!unidade || !previa) return
    setImportando(true)
    setErro(null)
    try {
      await criarPedidoCompra(
        {
          empresa_id: unidade.empresa_id,
          unidade_id: unidade.id,
          codigo_af: previa.codigoAf ?? `AF-${Date.now()}`,
          numero_pedido: previa.numeroPedido,
          titulo: previa.titulo,
          pedido_por: previa.pedidoPor,
          aprovado_por: previa.aprovadoPor,
          gerado_em: previa.geradoEm,
        },
        previa.itens.map((item, i) => ({
          ...item,
          produtoId: escolhasManuais[i] || item.produtoId,
        })),
      )
      setPrevia(null)
      setEscolhasManuais({})
      recarregar()
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao importar. Esse pedido já pode ter sido importado antes.')
    } finally {
      setImportando(false)
    }
  }

  const nomeProduto = new Map(produtos.map((p) => [p.id, p.nome]))

  return (
    <div>
      <div className="mb-6 rounded-xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-4">
        <p className="mb-1 text-sm font-medium text-slate-300">Importar Autorização de Fornecimento (AF)</p>
        <p className="mb-3 text-xs text-slate-500">
          Arraste o PDF da AF que vem da matriz (Nexus). O sistema identifica o pedido, o período e os itens pedidos —
          você só confere e importa.
        </p>

        <div
          onDragOver={(e) => {
            e.preventDefault()
            setArrastando(true)
          }}
          onDragLeave={() => setArrastando(false)}
          onDrop={aoSoltarPdf}
          onClick={() => inputPdfRef.current?.click()}
          className={`cursor-pointer rounded border-2 border-dashed p-6 text-center text-sm ${
            arrastando ? 'border-slate-500 bg-white/5' : 'border-white/10 text-slate-500'
          }`}
        >
          {processandoPdf ? 'Lendo PDF...' : 'Arraste o PDF da AF aqui, ou clique para escolher o arquivo.'}
          <input ref={inputPdfRef} type="file" accept=".pdf" className="hidden" onChange={(e) => processarPdf(e.target.files?.[0])} />
        </div>

        {erro && <p className="mt-3 text-sm text-red-400">{erro}</p>}

        {previa && (
          <div className="mt-4">
            <p className="mb-2 text-xs text-slate-500">
              {previa.codigoAf && <>{previa.codigoAf} · </>}
              {previa.titulo && <>{previa.titulo} · </>}
              {previa.itens.filter((i) => i.produtoId).length} de {previa.itens.length} produto(s) identificados
              automaticamente.
            </p>

            <div className="max-h-80 overflow-y-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-left text-slate-500">
                    <th className="py-1 pr-2 font-medium">Produto (AF)</th>
                    <th className="py-1 pr-2 font-medium">UN</th>
                    <th className="py-1 pr-2 font-medium">Qtde</th>
                    <th className="py-1 pr-2 font-medium">Produto no catálogo</th>
                  </tr>
                </thead>
                <tbody>
                  {previa.itens.map((item, i) => (
                    <tr key={i} className="border-b border-white/5 last:border-0">
                      <td className="py-1 pr-2">{item.nome}</td>
                      <td className="py-1 pr-2 text-slate-400">{item.unidadeMedida}</td>
                      <td className="py-1 pr-2 text-slate-400">{formatarQtd(item.qtdPedida)}</td>
                      <td className="py-1 pr-2">
                        {item.produtoId ? (
                          nomeProduto.get(item.produtoId)
                        ) : (
                          <select
                            value={escolhasManuais[i] ?? ''}
                            onChange={(e) => setEscolhasManuais({ ...escolhasManuais, [i]: e.target.value })}
                            className={`${inputCls} border-amber-500/40`}
                          >
                            <option value="">Não encontrado — escolher</option>
                            {produtos.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.nome}
                              </option>
                            ))}
                          </select>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button
              onClick={confirmarImportacao}
              disabled={importando}
              className="mt-3 rounded bg-gradient-to-r from-violet-500 to-fuchsia-500 px-4 py-2 text-sm font-semibold text-white shadow-[0_0_18px_rgba(168,85,247,0.35)] transition hover:from-violet-400 hover:to-fuchsia-400 disabled:opacity-60 disabled:shadow-none"
            >
              {importando ? 'Importando...' : 'Confirmar e importar pedido'}
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="overflow-x-auto rounded-xl border border-white/10 bg-slate-900/60 backdrop-blur-xl">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left text-slate-500">
                <th className="px-3 py-2 font-medium">AF</th>
                <th className="px-3 py-2 font-medium">Gerado em</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {carregando && (
                <tr>
                  <td colSpan={4} className="px-3 py-4 text-center text-slate-500">
                    Carregando...
                  </td>
                </tr>
              )}
              {!carregando && pedidos.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-3 py-4 text-center text-slate-500">
                    Nenhum pedido importado ainda.
                  </td>
                </tr>
              )}
              {pedidos.map((p) => (
                <tr
                  key={p.id}
                  onClick={() => abrir(p)}
                  className={`cursor-pointer border-b border-white/5 last:border-0 hover:bg-white/5 ${
                    selecionado?.id === p.id ? 'bg-white/5' : ''
                  }`}
                >
                  <td className="px-3 py-2">
                    {p.codigo_af}
                    {p.titulo && <span className="block text-xs text-slate-500">{p.titulo}</span>}
                  </td>
                  <td className="px-3 py-2 text-slate-400">{p.gerado_em ? formatarData(p.gerado_em.slice(0, 10)) : '—'}</td>
                  <td className="px-3 py-2 text-slate-400">{p.status}</td>
                  <td className="px-3 py-2 text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        excluir(p)
                      }}
                      className="text-xs text-red-400 hover:underline"
                    >
                      Excluir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div>
          {!selecionado ? (
            <p className="text-sm text-slate-500">Selecione um pedido à esquerda.</p>
          ) : (
            <div className="rounded-xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-4">
              <p className="mb-3 text-sm font-medium text-slate-300">
                {selecionado.codigo_af} {selecionado.numero_pedido && `· Pedido #${selecionado.numero_pedido}`}
              </p>
              <div className="mb-3 grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-slate-500">Fornecedor</label>
                  <input
                    value={edicao.fornecedor}
                    onChange={(e) => setEdicao({ ...edicao, fornecedor: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-500">Nota fiscal</label>
                  <input
                    value={edicao.notaFiscal}
                    onChange={(e) => setEdicao({ ...edicao, notaFiscal: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-500">Status</label>
                  <select
                    value={edicao.status}
                    onChange={(e) => setEdicao({ ...edicao, status: e.target.value as PedidoCompra['status'] })}
                    className={inputCls}
                  >
                    {STATUS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-500">Observação</label>
                  <input value={edicao.obs} onChange={(e) => setEdicao({ ...edicao, obs: e.target.value })} className={inputCls} />
                </div>
              </div>
              <button
                onClick={salvarEdicao}
                disabled={salvandoEdicao}
                className="mb-4 rounded bg-gradient-to-r from-violet-500 to-fuchsia-500 px-3 py-1.5 text-sm font-medium text-white shadow-[0_0_14px_rgba(168,85,247,0.3)] transition hover:from-violet-400 hover:to-fuchsia-400 disabled:opacity-60"
              >
                {salvandoEdicao ? 'Salvando...' : 'Salvar'}
              </button>

              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-left text-slate-500">
                    <th className="py-1 font-medium">Produto</th>
                    <th className="py-1 font-medium">Qtde</th>
                    <th className="py-1 font-medium">Un</th>
                  </tr>
                </thead>
                <tbody>
                  {itens.map((i) => (
                    <tr key={i.id} className="border-b border-white/5 last:border-0">
                      <td className="py-1">{i.produto_id ? (nomeProduto.get(i.produto_id) ?? i.produto_nome) : i.produto_nome}</td>
                      <td className="py-1 text-slate-400">{formatarQtd(i.qtd_pedida)}</td>
                      <td className="py-1 text-slate-400">{i.unidade_medida}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
