import { registerRemotes, loadRemote } from "@module-federation/runtime";

// La URL puede venir del entorno, de una API de configuracion o del tenant.
registerRemotes([
  { name: "remoteUI", entry: resolverEntradaSegunEntorno() },
]);

const { default: Boton } = await loadRemote("remoteUI/Boton");
