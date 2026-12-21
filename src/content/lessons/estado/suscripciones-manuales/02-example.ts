const store = new EventTarget(); // vive durante toda la aplicación

function montarWidget() {
  const nodo = document.createElement("div");
  // FUGA: el store retendrá esta función (y el nodo que captura) para siempre
  store.addEventListener("cambio", () => {
    nodo.textContent = "actualizado"; // el nodo ya no está en el documento
  });
  return nodo;
}
// cada llamada deja una escucha viva aunque su nodo se haya descartado
