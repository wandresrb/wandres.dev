import { switchMap, map } from 'rxjs';

const resultados$ = consulta$.pipe(
  switchMap((texto) => buscar(texto)),   // buscar devuelve un Observable
  map((res) => res.items),
);
