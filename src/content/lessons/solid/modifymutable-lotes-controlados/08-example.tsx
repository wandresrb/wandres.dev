import { modifyMutable, reconcile } from "solid-js/store";

const estado = createMutable({ usuarios: [] as { id: number; nombre: string }[] });

async function refrescar() {
  const frescos = await fetch("/api/usuarios").then((r) => r.json());

  // Difunde el array nuevo contra el actual: solo cambian las filas distintas
  modifyMutable(estado, reconcile(frescos, { key: "id" }));
}
