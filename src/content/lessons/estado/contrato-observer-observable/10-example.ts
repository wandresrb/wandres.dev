// Patron manual: agrupar suscripciones y cerrarlas juntas
const bag = new Subscription();
bag.add(clics$.subscribe(onClic));
bag.add(reloj$.subscribe(onTick));
bag.unsubscribe();   // al destruir el componente: cancela ambas de una vez

// Patron declarativo: dejar que un operador de cierre complete el stream
const destruido$ = new Subject<void>();
clics$.pipe(takeUntil(destruido$)).subscribe(onClic);
// destruido$.next() en el teardown hace complete y libera solo
