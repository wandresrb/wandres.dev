export class Ingesta extends WorkflowEntrypoint<Env, Params> {
  async run(event: WorkflowEvent<Params>, step: WorkflowStep) {
    const texto = await step.do("extraer texto", async () => {
      return await extraer(event.payload.lote);
    });

    const trozos = await step.do("trocear", async () => trocear(texto, 800));

    const vectores = await step.do(
      "generar embeddings",
      {
        retries: {
          limit: 5,
          delay: ({ ctx, error }) =>
            error.message.includes("rate limit") ? `${ctx.attempt * 30} seconds` : "10 seconds",
          backoff: "exponential",
        },
        timeout: "10 minutes",
      },
      async () => {
        const salida = await this.env.AI.run("@cf/baai/bge-base-en-v1.5", { text: trozos });
        return salida.data;
      },
    );

    await step.do("indexar en vectorize", async () => {
      await this.env.INDICE.upsert(vectores.map((v, i) => ({ id: `${event.payload.lote}-${i}`, values: v })));
    });
  }
}
