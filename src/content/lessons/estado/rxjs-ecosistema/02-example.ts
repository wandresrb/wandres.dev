import { webSocket } from 'rxjs/webSocket';
import { retry } from 'rxjs';

const canal$ = webSocket<Mensaje>('wss://api.ejemplo.com').pipe(
  retry({ delay: 1000, count: 5 }),   // reconecta con espera, hasta 5 veces
);
const sub = canal$.subscribe((m) => procesar(m));
// sub.unsubscribe() cierra el socket y cancela el reintento en curso
