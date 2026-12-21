import { map } from 'rxjs';

const posX$ = clics$.pipe(map((e) => e.clientX));    // stream infinito de eventos
const ticDoble$ = tic$.pipe(map((n) => n * 2));      // temporizador periodico
const nombre$ = perfil$.pipe(map((p) => p.nombre));  // una sola respuesta de red
