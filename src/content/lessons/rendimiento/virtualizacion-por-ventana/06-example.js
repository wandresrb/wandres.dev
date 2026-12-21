const datos = Array.from({ length: 50000 }, (_, i) => ({
  id: i,
  nombre: 'Registro ' + i,
}));

const lista = listaVirtual({
  contenedor: document.querySelector('#lista'),
  total: datos.length,
  altoFila: 40,
  render(nodo, i) {
    nodo.textContent = datos[i].id + ' — ' + datos[i].nombre;
    nodo.dataset.id = datos[i].id;
  },
});
