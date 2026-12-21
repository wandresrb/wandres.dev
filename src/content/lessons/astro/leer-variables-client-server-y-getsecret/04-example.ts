import { getSecret } from 'astro:env/server';

export const GET = () => {
  const clave = getSecret('PAYMENT_KEY'); // string | undefined, sin validar
  if (!clave) return new Response('config incompleta', { status: 500 });
  // usar la clave para firmar o autenticar...
};
