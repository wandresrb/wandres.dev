const historial = [
  { role: "user", content: "Que ha pasado con mi pedido A-1001" },
  {
    role: "assistant",
    content: [{ type: "tool-call", toolName: "buscarPedido", input: { codigo: "A-1001" } }],
  },
  {
    role: "tool",
    content: [{ type: "tool-result", toolName: "buscarPedido", output: { estado: "en reparto" } }],
  },
];
