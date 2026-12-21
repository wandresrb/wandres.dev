import { Subject, BehaviorSubject, ReplaySubject } from 'rxjs';

const bus$ = new Subject<Evento>();       // multicast, sin valor inicial
bus$.next({ tipo: 'abrir' });             // empujas tu mismo

const estado$ = new BehaviorSubject(0);   // guarda y reparte el ultimo valor
estado$.value;                            // acceso sincrono al actual

const historial$ = new ReplaySubject(3);  // reemite los ultimos 3 al suscribir
