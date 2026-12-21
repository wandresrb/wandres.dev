export class AgenteIngesta extends Agent<Env, Estado> {
  private herramientas() {
    return {
      procesarLote: tool({
        description: "Arranca la ingesta de un lote de documentos. Devuelve el identificador.",
        inputSchema: z.object({ lote: z.string(), documentos: z.number().int().max(500) }),
        execute: async ({ lote, documentos }) => {
          const instancia = await this.env.INGESTA.create({ params: { lote, documentos } });
          this.setState({ ...this.state, instanciaActiva: instancia.id });
          return { id: instancia.id, estado: await instancia.status() };
        },
      }),
    };
  }
}
