function Lista(props: { children: JSX.Element }) {
  const resueltos = children(() => props.children); // una evaluacion, cacheada
  return (
    <Show when={resueltos.toArray().length > 0} fallback={<p>Sin hijos</p>}>
      <ul>{resueltos()}</ul>
    </Show>
  );
}
