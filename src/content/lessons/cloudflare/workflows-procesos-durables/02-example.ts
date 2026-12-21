import { WorkflowEntrypoint, WorkflowStep, WorkflowEvent } from "cloudflare:workers";

type Params = { pedidoId: string };

export class ProcesarPedido extends WorkflowEntrypoint<Env, Params> {
  async run(event: WorkflowEvent<Params>, step: WorkflowStep) {
    const pago = await step.do("cobrar tarjeta", async () => {
      return await cobrar(event.payload.pedidoId);
    });

    await step.do("aprovisionar", async () => {
      await aprovisionar(pago.id);
    });

    await step.do("enviar confirmacion", async () => {
      await email(event.payload.pedidoId, pago.id);
    });
  }
}
