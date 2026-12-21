import { createResource } from "solid-js";

const [data] = createResource(cargarTodos);
// data() es atómico: cada refetch reemplaza el valor entero
// <For each={data()?.todos}> remonta TODO en cada revalidación
