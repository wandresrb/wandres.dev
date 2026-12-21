import { createAsyncStore } from "@solidjs/router";

// Cada revalidacion difea contra el valor previo por la clave id
const resenas = createAsyncStore(() => getResenas(id), {
  reconcile: { key: "id" },
});
// el For solo remonta las filas que de verdad cambiaron
