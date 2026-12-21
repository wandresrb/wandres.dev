import { toSignal, toObservable } from '@angular/core/rxjs-interop';

// Observable -> signal: consumir un stream como estado sincrono en la vista
const usuario = toSignal(usuario$, { initialValue: null });

// Signal -> observable: llevar estado al mundo de los operadores temporales
const busqueda = signal('');
const resultados = toSignal(
  toObservable(busqueda).pipe(debounceTime(300), switchMap(buscar)),
  { initialValue: [] },
);
