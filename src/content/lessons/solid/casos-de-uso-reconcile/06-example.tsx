// El socket manda un único elemento actualizado
socket.addEventListener("message", (e) => {
  const uno = JSON.parse(e.data) as Msg;
  const i = state.mensajes.findIndex((m) => m.id === uno.id);
  if (i >= 0) setState("mensajes", i, reconcile(uno)); // solo esa fila
  else setState("mensajes", (arr) => [...arr, uno]);   // alta
});
