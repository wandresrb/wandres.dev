const w = new Signal.subtle.Watcher(() => {
  // se llama cuando algo vigilado se ensucia; NO calcules aqui
  queueMicrotask(() => {
    for (const s of w.getPending()) s.get();  // reevalua los computados sucios
    w.watch();                                 // se rearma para el proximo aviso
  });
});

w.watch(doble);     // empieza a vigilar el computed
