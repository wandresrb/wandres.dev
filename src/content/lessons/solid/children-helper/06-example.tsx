function Contar(props: { children: JSX.Element }) {
  const resueltos = children(() => props.children);
  return <p>Hay {resueltos.toArray().length} hijos.</p>;
}
