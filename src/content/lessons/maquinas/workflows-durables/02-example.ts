export class ProcesarPedido extends WorkflowEntrypoint {
  async run(event: { payload: { pedidoId: string } }, step: Step) {
    const cobro = await step.do('cobrar', () => pasarela.cobrar(event.payload.pedidoId))
    await step.sleep('espera-de-desistimiento', '14 days')
    const envio = await step.do('preparar-envio', () => almacen.reservar(cobro.referencia))
    return { cobro: cobro.referencia, envio: envio.guia }
  }
}
