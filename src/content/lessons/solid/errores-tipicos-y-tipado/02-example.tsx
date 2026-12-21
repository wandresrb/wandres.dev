// MAL: desconecta las props reactivas
function Saludo(props: { nombre: string }) {
  const { nombre } = props;        // foto
  return <p>Hola, {nombre}</p>;    // no reacciona
}

// BIEN: accede en el punto de uso
function Saludo(props: { nombre: string }) {
  return <p>Hola, {props.nombre}</p>;
}
