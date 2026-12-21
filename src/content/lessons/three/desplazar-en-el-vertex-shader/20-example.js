const materialProfundidad = new THREE.MeshDepthMaterial( {
  depthPacking: THREE.RGBADepthPacking
} );
materialProfundidad.onBeforeCompile = material.onBeforeCompile;
materialProfundidad.customProgramCacheKey = () => 'onda-profundidad';

malla.customDepthMaterial = materialProfundidad;
