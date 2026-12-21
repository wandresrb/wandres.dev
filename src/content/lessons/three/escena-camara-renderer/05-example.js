export function destruir(renderer, scene) {
  // 1. Parar el bucle antes que nada.
  renderer.setAnimationLoop(null);

  // 2. Liberar los recursos de GPU de cada objeto dibujable.
  scene.traverse((objeto) => {
    if (objeto.geometry) objeto.geometry.dispose();

    const materiales = Array.isArray(objeto.material) ? objeto.material : [objeto.material];
    for (const material of materiales) {
      if (!material) continue;
      for (const clave of Object.keys(material)) {
        const valor = material[clave];
        if (valor && valor.isTexture) valor.dispose();
      }
      material.dispose();
    }
  });

  // 3. Cerrar el contexto grafico y quitar el canvas del documento.
  renderer.dispose();
  renderer.domElement.remove();
}
