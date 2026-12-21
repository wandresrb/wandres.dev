// bien: el acceso a la prop llega vivo al JSX
function Saludo(props: { nombre: string }) {
  return <span>{props.nombre}</span>;
}
