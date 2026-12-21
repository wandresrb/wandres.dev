// data/registro.ts  —  el modulo entero es de servidor
"use server";

export async function registrar(mensaje: string) {
  console.log(mensaje);
}

export async function contarEventos() {
  return db.eventos.count();      // el cliente nunca ve esta consulta
}
