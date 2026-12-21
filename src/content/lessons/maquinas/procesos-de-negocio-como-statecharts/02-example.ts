async function marcarPagado(pedidoId: string) {
  const pedido = await repo.find(pedidoId)
  if (pedido.status === 'cancelado') throw new Error('no se puede pagar')
  if (pedido.reembolsado) throw new Error('ya reembolsado')
  await repo.update(pedidoId, { status: 'pagado', pagadoEn: new Date() })
  await cola.enviar('preparar-envio', { pedidoId })
}
