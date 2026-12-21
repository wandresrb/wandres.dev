import { map, filter, tap } from 'rxjs';

const pares$ = numeros$.pipe(
  filter((n) => n % 2 === 0),       // deja pasar solo los pares
  tap((n) => console.log('paso', n)), // efecto lateral, no transforma
  map((n) => n * 10),               // multiplica cada uno por diez
);
