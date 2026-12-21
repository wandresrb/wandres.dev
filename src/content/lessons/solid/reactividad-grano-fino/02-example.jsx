import { createSignal, createEffect } from "solid-js";

function Contador() {
  const [count, setCount] = createSignal(0);
  const [tema, setTema] = createSignal("azul");

  // Este efecto lee count(): se suscribe SOLO a count.
  createEffect(() => console.log("count =", count()));

  return (
    <button class={tema()} onClick={() => setCount(count() + 1)}>
      Clics: {count()}
    </button>
  );
}
