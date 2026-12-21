import { debounceTime, distinctUntilChanged, filter, map } from 'rxjs';

const consulta$ = teclas$.pipe(
  map((e) => (e.target as HTMLInputElement).value),
  debounceTime(300),                      // espera a que el usuario pare
  distinctUntilChanged(),                 // ignora si el texto no cambio
  filter((texto) => texto.length >= 2),   // no busques con una letra
);
