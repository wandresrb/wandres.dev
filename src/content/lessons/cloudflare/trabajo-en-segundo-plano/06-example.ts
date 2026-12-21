export class AltaDeCliente extends WorkflowEntrypoint<Env, Alta> {
  async run(evento: WorkflowEvent<Alta>, step: WorkflowStep) {
    const cuenta = await step.do("crear cuenta", async () => crearCuenta(evento.payload));

    await step.do(
      "provisionar recursos",
      { retries: { limit: 5, delay: "10 seconds", backoff: "exponential" } },
      async () => provisionar(cuenta.id, this.env),
    );

    await step.sleep("periodo de prueba", "14 days");
    await step.do("primer cobro", async () => cobrar(cuenta.id, this.env));
  }
}
