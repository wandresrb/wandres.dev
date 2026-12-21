function Fila(props) {
  return crearElemento('li', { class: 'fila' },
    crearElemento('span', { class: 'etiqueta' }, 'Nombre'),
    crearElemento('span', { class: 'valor' }, props.nombre));
}
