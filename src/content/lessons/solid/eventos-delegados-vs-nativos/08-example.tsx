import { createSignal, For } from "solid-js";

function ListaSeleccionable(props: { items: { id: number; texto: string }[] }) {
  const [sel, setSel] = createSignal<number | null>(null);

  // Handler tipado y reutilizado por todas las filas: el dato primero.
  const elegir = (id: number, e: MouseEvent) => {
    setSel(id);
    (e.currentTarget as HTMLLIElement).scrollIntoView({ block: "nearest" });
  };

  return (
    <ul>
      <For each={props.items}>
        {(it) => (
          <li onClick={[elegir, it.id]} classList={{ sel: sel() === it.id }}>
            {it.texto}
          </li>
        )}
      </For>
    </ul>
  );
}
