import { tool } from "ai";
import { z } from "zod";

const buscarPedido = tool({
  description:
    "Busca un pedido del cliente autenticado por su codigo. Devuelve estado y fecha. " +
    "No sirve para modificar el pedido ni para buscar por nombre de cliente.",
  inputSchema: z.object({
    codigo: z
      .string()
      .regex(/^[A-Z]-\d{4}$/)
      .describe("Codigo del pedido, con el formato A-1001"),
  }),
  execute: async ({ codigo }) => {
    const pedido = await consultarPedido(codigo);
    return pedido ?? { error: "no_encontrado", codigo };
  },
});
