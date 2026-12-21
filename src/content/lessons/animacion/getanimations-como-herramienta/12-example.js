const fugas = document.getAnimations()
  .filter((a) => a.effect?.target && !a.effect.target.isConnected);
console.assert(fugas.length === 0, "animaciones sobre nodos desconectados", fugas);
