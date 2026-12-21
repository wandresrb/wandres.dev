const raiz = document.getElementById("raiz-reservas");

const app = Elm.Reservas.init({
  node: raiz,
  flags: {
    apiUrl: "/api/v2",
    idioma: document.documentElement.lang,
    usuario: window.SESION ? window.SESION.id : null,
  },
});
