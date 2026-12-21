if (pathname === "/tareas") {
  if (request.method === "GET") return listarTareas();
  if (request.method === "POST") return crearTarea(request);
  return new Response("Metodo no permitido", { status: 405 });
}
