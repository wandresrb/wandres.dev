export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const form = await request.formData();
  const fichero = form.get('archivo');

  if (!(fichero instanceof File)) {
    return Response.json({ error: 'falta el archivo' }, { status: 400 });
  }
  if (fichero.size > 2_000_000) {
    return Response.json({ error: 'demasiado grande' }, { status: 413 });
  }
  if (!fichero.type.startsWith('image/')) {
    return Response.json({ error: 'tipo no permitido' }, { status: 415 });
  }

  const bytes = await fichero.arrayBuffer();
  const url = await guardarEnAlmacen(fichero.name, bytes);
  return Response.json({ url }, { status: 201 });
};
