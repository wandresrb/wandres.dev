// Un listener para toda la lista, sin importar cuantas filas haya.
lista.addEventListener('click', (evento) => {
  const fila = evento.target.closest('.fila');
  if (!fila || !lista.contains(fila)) return;
  seleccionar(fila.dataset.id);
});
