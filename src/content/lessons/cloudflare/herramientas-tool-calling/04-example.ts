export class AgenteSoporte extends Agent<Env, Estado> {
  private herramientas() {
    return {
      emitirReembolso: tool({
        description: "Emite un reembolso sobre un pedido del cliente de esta conversacion.",
        inputSchema: z.object({
          pedido: z.string().regex(/^[A-Z]-\d{4}$/),
          importe: z.number().positive().max(200),
          motivo: z.enum(["defectuoso", "no_recibido", "duplicado"]),
        }),
        needsApproval: async ({ importe }) => importe > 50,
        execute: async ({ pedido, importe, motivo }) => {
          const duenos = this.sql`SELECT cliente FROM pedidos WHERE id = ${pedido}`;
          if (duenos[0]?.cliente !== this.state.clienteId) {
            return { error: "pedido_ajeno" };
          }
          const recibo = await this.env.PAGOS.reembolsar(pedido, importe, motivo);
          this.setState({ ...this.state, euros: this.state.euros + importe });
          return { ok: true, recibo };
        },
      }),
    };
  }
}
