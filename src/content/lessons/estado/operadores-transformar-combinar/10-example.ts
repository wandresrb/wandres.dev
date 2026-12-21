import { combineLatest, map } from 'rxjs';

// filtro y orden son dos controles independientes de la UI
const listaVisible$ = combineLatest([datos$, filtro$, orden$]).pipe(
  map(([datos, filtro, orden]) => aplicar(datos, filtro, orden)),
);
