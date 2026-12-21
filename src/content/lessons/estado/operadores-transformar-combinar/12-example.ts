import { scan, shareReplay } from 'rxjs';

const total$ = importes$.pipe(
  scan((acc, x) => acc + x, 0),   // acumula: estado a partir de eventos
  shareReplay(1),                 // comparte y recuerda el ultimo valor
);
