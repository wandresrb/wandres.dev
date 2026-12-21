const espia$ = new Observable<number>((sub) => {
  console.log('productor arranca');       // solo al suscribir
  const id = setInterval(() => sub.next(Date.now()), 500);
  return () => clearInterval(id);          // teardown: al desuscribir
});

const s = espia$.subscribe((v) => console.log(v));
setTimeout(() => s.unsubscribe(), 2000);   // corta el trabajo limpiamente
