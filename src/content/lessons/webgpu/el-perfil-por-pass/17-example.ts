// Un atajo honesto para produccion: que el codigo ni siquiera exista.
const perfilador = import.meta.env.DEV
  ? new PerfiladorGPU(device, ["culling", "sombras", "gbuffer", "ssao", "iluminacion", "bloom"])
  : null;
