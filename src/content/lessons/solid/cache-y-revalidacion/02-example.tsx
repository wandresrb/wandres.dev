import { action } from "@solidjs/router";

// Sin acotar: al publicar una resena, TODAS las queries se revalidan
export const publicarResena = action(async (form: FormData) => {
  "use server";
  await db.resena.create({ data: leer(form) });
  // ...sin mas, el router revalida getProducto, getProductos, getResenas...
}, "publicarResena");
