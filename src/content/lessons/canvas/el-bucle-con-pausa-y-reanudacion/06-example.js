document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    parar();
    pausarSonido();
    detenerSondeoDeRed();
  } else {
    arrancar();
  }
});
