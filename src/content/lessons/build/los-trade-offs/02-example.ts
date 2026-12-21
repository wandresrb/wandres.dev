import { loadRemote, registerPlugins } from "@module-federation/runtime";

// Un plugin de runtime intercepta el fallo de un remote y degrada con gracia.
registerPlugins([
  {
    name: "fallback",
    errorLoadRemote({ id, error }) {
      reportar(id, error);
      return { default: () => renderMensajeDeGracia() };
    },
  },
]);

const modulo = await loadRemote("catalogo/Panel");
