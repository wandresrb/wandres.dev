import { createSignal, useTransition } from "solid-js";

function Selector() {
  const [pending, start] = useTransition();
  const [id, setId] = createSignal(1);

  const elegir = (n: number) => start(() => setId(n));

  return (
    <nav aria-busy={pending()}>
      <button onClick={() => elegir(1)}>Uno</button>
      <button onClick={() => elegir(2)}>Dos</button>
    </nav>
  );
}
