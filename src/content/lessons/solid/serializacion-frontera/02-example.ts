// data/carrito.ts
"use server";

export async function guardar(carrito: { items: string[]; total: number }) {
  // 'carrito' aqui es una RECONSTRUCCION, no el mismo objeto del cliente
  return db.carritos.upsert(carrito);
}
