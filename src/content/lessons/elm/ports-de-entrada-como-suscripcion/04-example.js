const app = Elm.Main.init({ node: document.getElementById("raiz") });

// Un websocket empuja mensajes cuando quiere
const socket = new WebSocket("wss://ejemplo.test/sala");
socket.addEventListener("message", function (evento) {
  app.ports.desdeFuera.send(JSON.parse(evento.data));
});

// Otra fuente distinta, el mismo port
window.addEventListener("online", function () {
  app.ports.desdeFuera.send({ tipo: "conexion", estado: "recuperada" });
});
