export const prerender = false;

const cors = {
  'Access-Control-Allow-Origin': 'https://app.ejemplo.com',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export const OPTIONS: APIRoute = () =>
  new Response(null, { status: 204, headers: cors });

export const POST: APIRoute = async ({ request }) => {
  const datos = await request.json();
  return Response.json({ recibido: datos }, { headers: cors });
};
