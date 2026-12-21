const material = new THREE.MeshStandardMaterial();
material.userData.modo = 'ondas';

material.onBeforeCompile = (shader) => {
  shader.uniforms.uTiempo = { value: 0 };
  shader.vertexShader = 'uniform float uTiempo;\n' + shader.vertexShader;
};

// Sin esto, otro material con onBeforeCompile distinto podria reutilizar
// este programa por tener el resto de parametros identicos
material.customProgramCacheKey = () => material.userData.modo;
