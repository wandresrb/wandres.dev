function componente() {
  const s1 = fuente.subscribe(actualizarA);
  const s2 = otra.subscribe(actualizarB);
  const t = setInterval(refrescar, 1000);
  const escuchador = () => ajustar();
  window.addEventListener('resize', escuchador);

  return () => {
    s1.unsubscribe();
    s2.unsubscribe();
    clearInterval(t);
    window.removeEventListener('resize', escuchador);
  };
}
