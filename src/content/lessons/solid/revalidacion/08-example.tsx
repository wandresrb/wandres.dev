import { action, redirect, reload } from "@solidjs/router";

export const borrarTodo = action(async (id: string) => {
  await borrarEnServidor(id);
  return reload({ revalidate: getTodos.key }); // recarga la ruta, solo la lista
}, "borrarTodo");

export const crearFactura = action(async (datos: DatosFactura) => {
  const nueva = await crearEnServidor(datos);
  throw redirect(`/facturas/${nueva.id}`, { revalidate: getFacturas.key });
}, "crearFactura");
