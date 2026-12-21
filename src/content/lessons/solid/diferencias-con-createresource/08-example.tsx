import { createAsyncStore } from "@solidjs/router";

// se lee como createAsync, pero por dentro reconcilia: grano fino en colecciones
const todos = createAsyncStore(() => getTodos(), { reconcile: { key: "id" } });
// <For each={todos()}> no remonta filas intactas al revalidar
