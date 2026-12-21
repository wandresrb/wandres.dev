// Parece un import local, pero "remoteUI" vive en OTRO despliegue.
// El navegador lo resuelve en runtime, no el bundler en build.
const { Boton } = await import("remoteUI/Boton");
