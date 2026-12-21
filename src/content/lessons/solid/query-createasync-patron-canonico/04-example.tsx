// ~/lib/productos.ts
import { query } from "@solidjs/router";

export const getProducto = query(async (id: string) => {
  "use server";
  const producto = await db.producto.findUnique({ where: { id } });
  if (!producto) throw new Error("producto no encontrado");
  return producto;
}, "producto");

export const getProductos = query(async () => {
  "use server";
  return db.producto.findMany({ orderBy: { nombre: "asc" } });
}, "productos");
