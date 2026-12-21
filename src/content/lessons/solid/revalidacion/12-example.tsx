import { createAsyncStore } from "@solidjs/router";

// Cada revalidacion difea contra el valor previo por la clave id:
const todos = createAsyncStore(() => getTodos(), {
  reconcile: { key: "id" },
});
// <For each={todos()}> solo remonta las filas que de verdad cambiaron
