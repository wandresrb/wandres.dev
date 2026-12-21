function Estado<T>(props: {
  inicial: T;
  children: (par: [() => T, (v: T) => void]) => JSX.Element;
}) {
  const par = createSignal(props.inicial);
  return <>{props.children(par)}</>;
}

// uso: el hijo recibe el estado inyectado
<Estado inicial={0}>
  {([n, setN]) => (
    <button onClick={() => setN(n() + 1)}>Van {n()}</button>
  )}
</Estado>;
