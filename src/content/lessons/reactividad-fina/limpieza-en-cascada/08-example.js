efecto(() => {
  const id = setInterval(() => refrescar(canal()), 1000);
  alLimpiar(() => clearInterval(id));
});
// cada vez que canal() cambia: se cancela el intervalo viejo y se crea uno nuevo
