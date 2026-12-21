const configuraciones = new Map();
for (const material of escena.materiales) {
  const cfg = {
    NUM_LUCES: escena.numLuces,
    USA_NORMAL_MAP: material.mapaNormal ? 1 : 0,
    USA_SOMBRAS: material.recibeSombras ? 1 : 0,
  };
  configuraciones.set(GestorDeVariantes.clave(cfg), cfg);
}
await Promise.all([...configuraciones.values()].map((c) => gestor.obtener(c)));
