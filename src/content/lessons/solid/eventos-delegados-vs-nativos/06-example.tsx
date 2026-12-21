function Fila(props: { id: number; nombre: string }) {
  // remove recibe el dato como PRIMER argumento y el evento como segundo.
  return <li onClick={[remove, props.id]}>{props.nombre}</li>;
}

function remove(id: number, e: MouseEvent) {
  // e.currentTarget es el <li>; id llega ya vinculado, sin closure.
  console.log("borrar", id, e.currentTarget);
}
