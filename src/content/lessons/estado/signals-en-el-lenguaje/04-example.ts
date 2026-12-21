const w = new Signal.subtle.Watcher(() => queueMicrotask(procesar))
w.watch(doble)

function procesar() {
  for (const s of w.getPending()) s.get()  // releer reengancha el vigilante
  w.watch()
}
