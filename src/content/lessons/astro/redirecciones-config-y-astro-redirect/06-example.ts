// src/pages/api/enviar.ts
export const prerender = false;

export async function POST({ request, redirect }) {
  const datos = await request.formData();
  await guardar(datos);
  return redirect('/gracias');
}
