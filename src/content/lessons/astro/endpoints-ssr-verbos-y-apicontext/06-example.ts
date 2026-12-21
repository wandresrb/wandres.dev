export const POST: APIRoute = async ({ request }) => {
  const tipo = request.headers.get('content-type') ?? '';

  if (tipo.includes('application/json')) {
    const cuerpo = await request.json();       // objeto ya parseado
    return Response.json({ recibido: cuerpo });
  }

  if (tipo.includes('form')) {
    const form = await request.formData();      // FormData
    const email = form.get('email');
    return Response.json({ email });
  }

  const texto = await request.text();           // texto crudo
  return new Response(texto);
};
