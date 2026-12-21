const [perfil, setPerfil] = createStore<Perfil>(vacio);

async function cargarPerfil() {
  const fresco = await fetch("/api/perfil").then((r) => r.json());
  setPerfil(reconcile(fresco)); // diffea campo a campo, sin key porque no es lista
}
