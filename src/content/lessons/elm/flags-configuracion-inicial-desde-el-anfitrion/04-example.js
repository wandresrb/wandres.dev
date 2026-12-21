const guardado = localStorage.getItem("estado");

Elm.Main.init({
  node: document.getElementById("raiz"),
  flags: {
    api: "https://api.ejemplo.test",
    idioma: navigator.language,
    estadoPrevio: guardado ? JSON.parse(guardado) : null,
    ahora: Date.now(),
  },
});
