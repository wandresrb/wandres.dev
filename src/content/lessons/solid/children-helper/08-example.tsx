function Panel(props: { abierto: boolean; children: JSX.Element }) {
  const resueltos = children(() => props.children); // crea los nodos YA
  return <Show when={props.abierto}>{resueltos()}</Show>;
}
