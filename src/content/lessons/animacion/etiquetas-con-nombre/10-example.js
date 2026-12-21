botonSiguiente.addEventListener('click', () => {
  const destino = tl.nextLabel();
  if (destino) tl.tweenTo(destino);
});

botonAnterior.addEventListener('click', () => {
  const destino = tl.previousLabel();
  if (destino) tl.tweenTo(destino);
});
