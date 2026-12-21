// En el servidor. Retardo aleatorizado por usuario, no por peticion.
import { createHash } from 'node:crypto';

const RETARDO_MS = 300;
const RUTAS_EXCLUIDAS = ['/pago', '/carrito', '/cuenta'];

function grupo(idUsuario) {
  const h = createHash('sha256').update(`exp-latencia:${idUsuario}`).digest();
  return h[0] % 2 === 0 ? 'control' : 'retardado';
}

export async function middleware(peticion, siguiente) {
  const id = peticion.cookies.get('uid')?.value;
  const ruta = new URL(peticion.url).pathname;

  if (!id || RUTAS_EXCLUIDAS.some((r) => ruta.startsWith(r))) {
    return siguiente();
  }

  const g = grupo(id);
  // La marca viaja con cada evento de analitica.
  peticion.headers.set('x-exp-latencia', g);

  if (g === 'retardado') {
    await new Promise((r) => setTimeout(r, RETARDO_MS));
  }
  return siguiente();
}
