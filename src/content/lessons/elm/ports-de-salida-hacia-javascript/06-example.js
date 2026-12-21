const app = Elm.Main.init({
  node: document.getElementById("raiz"),
});

app.ports.guardarEstado.subscribe(function (datos) {
  try {
    localStorage.setItem("estado", JSON.stringify(datos));
  } catch (e) {
    // El almacenamiento puede estar lleno o bloqueado
    app.ports.fallo.send("no se pudo guardar");
  }
});
