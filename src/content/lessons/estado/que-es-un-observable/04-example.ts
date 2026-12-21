import { of, EMPTY, NEVER, throwError } from 'rxjs';

of(42, 7, 13);                     // emite tres valores y completa
EMPTY;                             // completa sin emitir nada (vacio)
NEVER;                             // no emite ni completa jamas
throwError(() => new Error('roto')); // termina con error, sin next
