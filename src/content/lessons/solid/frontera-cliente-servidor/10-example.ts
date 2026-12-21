// server/db.ts  —  guarda defensiva contra imports accidentales del cliente
import { isServer } from "solid-js/web";

if (!isServer) {
  throw new Error("server/db.ts es solo de servidor: no lo importes desde el cliente");
}

export const db = crearCliente(import.meta.env.DATABASE_URL);
