import * as THREE from 'three';

export function inventario(raiz) {
  const datos = {
    nodos: 0, mallas: 0, triangulos: 0,
    geometrias: new Set(), materiales: new Set(), texturas: new Set(),
  };

  raiz.traverse((nodo) => {
    datos.nodos += 1;
    if (!nodo.isMesh) return;

    datos.mallas += 1;
    datos.geometrias.add(nodo.geometry);

    const posicion = nodo.geometry.attributes.position;
    const cuenta = nodo.geometry.index ? nodo.geometry.index.count : posicion.count;
    const instancias = nodo.isInstancedMesh ? nodo.count : 1;
    datos.triangulos += (cuenta / 3) * instancias;

    for (const material of [].concat(nodo.material)) {
      datos.materiales.add(material);
      for (const clave of Object.keys(material)) {
        const valor = material[clave];
        if (valor && valor.isTexture) datos.texturas.add(valor);
      }
    }
  });

  return {
    nodos: datos.nodos,
    mallas: datos.mallas,
    triangulos: datos.triangulos,
    geometriasUnicas: datos.geometrias.size,
    materialesUnicos: datos.materiales.size,
    texturasUnicas: datos.texturas.size,
  };
}
