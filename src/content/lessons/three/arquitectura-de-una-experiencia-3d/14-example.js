export async function arrancar(contenedor, crearModulo) {
  const maquina = crearMaquina((e) => (contenedor.dataset.estado = e));
  maquina.ir(ESTADOS.COMPROBANDO);

  if (!WebGL.isWebGL2Available()) {
    maquina.ir(ESTADOS.ALTERNATIVA);
    return null;
  }

  const capa = crearCapaDeRender(contenedor);   // renderer, composer, presupuesto
  maquina.ir(ESTADOS.CARGANDO);

  let modulo;
  try {
    modulo = await crearModulo(capa);
  } catch (e) {
    console.error(e);
    maquina.ir(ESTADOS.ERROR);
    maquina.ir(ESTADOS.ALTERNATIVA);
    return null;
  }

  maquina.ir(ESTADOS.PREPARANDO);
  await capa.renderer.compileAsync(modulo.scene, modulo.camera, modulo.scene);

  const ciclo = crearCicloDeVida(contenedor, capa, modulo, maquina);
  maquina.ir(ESTADOS.ACTIVO);

  return {
    modulo,
    destruir() {
      ciclo.destruir();
      modulo.destruir();
      capa.destruir();
    },
  };
}
