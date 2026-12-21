interface SignalState<T> {
  value: T;
  observers: Computation<any>[] | null;   // quien me lee
  observerSlots: number[] | null;         // mi indice en las sources de cada lector
  comparator?: (a: T, b: T) => boolean;   // el equals
}

interface Computation<T> {
  fn: (prev: T) => T;                      // el cuerpo a re-ejecutar
  state: number;                           // 0 limpio, 1 STALE, 2 PENDING
  sources: SignalState<any>[] | null;      // a quien leo
  sourceSlots: number[] | null;            // mi indice en los observers de cada fuente
  owner: Owner | null;                     // el ambito duenno
  updatedAt: number | null;                // en que tick corri por ultima vez
  pure: boolean;                           // memo (true) o efecto (false)
}
