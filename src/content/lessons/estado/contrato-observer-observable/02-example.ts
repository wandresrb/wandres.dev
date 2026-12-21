const reloj$ = new Observable<number>((subscriber) => {
  let n = 0;
  const id = setInterval(() => subscriber.next(n++), 1000);
  // La función de teardown: se ejecuta al desuscribir o completar
  return () => clearInterval(id);
});

const sub = reloj$.subscribe({
  next: (v) => console.log('tick', v),
  error: (e) => console.error('fallo', e),
  complete: () => console.log('fin'),
});
