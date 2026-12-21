async function crearTarea(request: Request): Promise<Response> {
  const datos = await request.json();
  // ... guardar la tarea en algun binding ...
  return Response.json({ creada: true }, { status: 201 });
}
