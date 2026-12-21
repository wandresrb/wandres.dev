import { fromEvent, interval, from } from 'rxjs';

// Eventos del DOM: un stream de clics que no termina nunca
const clics$ = fromEvent<PointerEvent>(boton, 'click');

// Tiempo: un stream que emite 0, 1, 2... cada segundo
const tic$ = interval(1000);

// Una Promise adaptada: un stream de exactamente un valor y complete
const perfil$ = from(fetch('/api/perfil').then((r) => r.json()));
