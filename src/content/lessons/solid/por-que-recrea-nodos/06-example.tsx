function Lista(props: { children: JSX.Element }) {
  const hayHijos = () => props.children != null;   // lectura 1
  return (
    <Show when={hayHijos()} fallback={<p>Sin hijos</p>}>
      <ul>{props.children}</ul>                     {/* lectura 2 */}
    </Show>
  );
}
