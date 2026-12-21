// Absolver al estado y acusar a la vista: imprime justo antes de devolver.
function Fila({ item }: Props) {
  console.log('render con', item.cantidad) // si aqui el valor es correcto...
  return <td>{item.cantidad}</td>          // ...y la pantalla miente, el fallo es de vista
}

// Sospechoso tipico: un comparador que ignora la prop que si cambio.
export default memo(Fila, (a, b) => a.item.id === b.item.id) // cantidad nunca se compara
