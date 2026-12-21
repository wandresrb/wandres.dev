import { For, createSignal } from "solid-js";

function Lista() {
  const [items] = createSignal([{ id: 1, txt: "a" }, { id: 2, txt: "b" }]);
  return (
    <ul>
      <For each={items()}>{(item) => <li>{item.txt}</li>}</For>
    </ul>
  );
}
