function ListaColor(props: { color: string; children: JSX.Element }) {
  const resueltos = children(() => props.children);
  createEffect(() => {
    resueltos.toArray().forEach((n) => {
      if (n instanceof HTMLElement) n.style.color = props.color;
    });
  });
  return <>{resueltos()}</>;
}
