// El anfitrión es una pieza con contrato, no un vertedero de utilidades
const app = Elm.Main.init({
  node: document.getElementById("raiz"),
  flags: { api: "https://api.ejemplo.test" },
});

// Lo que la aplicación publica hacia fuera
app.ports.guardar.subscribe(function (texto) {
  localStorage.setItem("nota", texto);
});

// Lo que el mundo empuja hacia dentro
window.addEventListener("online", function () {
  app.ports.llegoAlgo.send("conexion recuperada");
});
