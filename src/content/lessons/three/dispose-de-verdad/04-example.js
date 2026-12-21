import * as THREE from 'three';

/**
 * Libera todos los recursos de GPU de un subarbol y lo desconecta del padre.
 * @param {THREE.Object3D} raiz
 * @param {Set<object>} [vistos] recursos ya liberados, para compartidos
 */
export function liberarSubarbol(raiz, vistos = new Set()) {
  function liberarTextura(t) {
    if (!t || !t.isTexture || vistos.has(t)) return;
    vistos.add(t);
    t.dispose();
  }

  function liberarMaterial(material) {
    if (!material || vistos.has(material)) return;
    vistos.add(material);

    // Todas las propiedades del material que sean texturas:
    // map, normalMap, roughnessMap, metalnessMap, aoMap, emissiveMap,
    // alphaMap, envMap, lightMap, displacementMap, bumpMap, ...
    for (const clave of Object.keys(material)) {
      liberarTextura(material[clave]);
    }

    // ShaderMaterial y NodeMaterial guardan texturas en uniforms
    if (material.uniforms) {
      for (const nombre of Object.keys(material.uniforms)) {
        const v = material.uniforms[nombre]?.value;
        if (!v) continue;
        if (v.isTexture) liberarTextura(v);
        else if (v.isWebGLRenderTarget) v.dispose();
        else if (Array.isArray(v)) v.forEach((x) => liberarTextura(x));
      }
    }

    material.dispose();
  }

  raiz.traverse((objeto) => {
    if (objeto.geometry && !vistos.has(objeto.geometry)) {
      vistos.add(objeto.geometry);
      objeto.geometry.dispose();
    }

    if (objeto.material) {
      const materiales = Array.isArray(objeto.material)
        ? objeto.material
        : [objeto.material];
      for (const m of materiales) liberarMaterial(m);
    }

    // SkinnedMesh: el esqueleto tiene su propia textura de huesos
    if (objeto.isSkinnedMesh && objeto.skeleton) {
      objeto.skeleton.dispose();
    }

    // InstancedMesh y BatchedMesh tienen dispose propio para sus buffers
    if (typeof objeto.dispose === 'function' && objeto !== raiz) {
      objeto.dispose();
    }
  });

  raiz.removeFromParent();
  return vistos;
}
