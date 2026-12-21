const [state, setState] = createStore({ mensajes: [] as Msg[] });
const socket = new WebSocket(url);

socket.addEventListener("message", (e) => {
  const lote = JSON.parse(e.data) as Msg[];
  setState("mensajes", reconcile(lote, { key: "id" })); // instantánea completa
});

onCleanup(() => socket.close());
