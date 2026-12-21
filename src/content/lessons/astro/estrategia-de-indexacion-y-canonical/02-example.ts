// noindex por cabecera, util para PDFs y respuestas de endpoint
export const GET: APIRoute = () => {
  return new Response(cuerpo, {
    headers: { 'X-Robots-Tag': 'noindex' },
  });
};
