const s$ = new Observable<number>((sub) => {
  sub.next(1);
  sub.complete();
  sub.next(2);   // IGNORADO: llega tras complete, nadie lo recibe
});
