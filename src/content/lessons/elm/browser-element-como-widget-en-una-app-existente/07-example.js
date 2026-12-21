const paneles = new Map();

for (const nodo of document.querySelectorAll(".panel-elm")) {
  const app = Elm.Reservas.init({
    node: nodo,
    flags: { apiUrl: "/api/v2", idioma: "es", usuario: null },
  });
  app.ports.reservaGuardada.subscribe((carga) => {
    document.dispatchEvent(new CustomEvent("reserva:guardada", { detail: carga }));
  });
  paneles.set(nodo.dataset.panelId, app);
}
