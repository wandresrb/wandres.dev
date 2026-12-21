import type { APIContext } from 'astro';

export async function POST({ session, request }: APIContext) {
  const carrito = (await session?.get('carrito')) ?? [];
  const item = await request.json();
  carrito.push(item);
  session?.set('carrito', carrito); // sincrono; se persiste al cerrar la peticion
  return Response.json({ carrito });
}
