enviarCorreo: tool({
  description: "Envia un correo a un segmento de clientes.",
  inputSchema: z.object({ segmento: z.string(), asunto: z.string(), destinatarios: z.number() }),
  needsApproval: async ({ destinatarios }) => destinatarios > 25,
  execute: async ({ segmento, asunto }) => this.env.CORREO.enviar(segmento, asunto),
});
