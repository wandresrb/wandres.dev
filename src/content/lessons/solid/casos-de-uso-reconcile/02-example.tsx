import { createStore, reconcile } from "solid-js/store";

const [state, setState] = createStore({ todos: [] as Todo[] });

async function revalidar() {
  const frescos = await fetch("/api/todos").then((r) => r.json());
  setState("todos", reconcile(frescos, { key: "id" }));
}

onMount(revalidar);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") revalidar();
});
