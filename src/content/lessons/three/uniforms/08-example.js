mesh.onBeforeRender = () => {
  material.uniforms.uIntensidad.value = calcularAlgo();
  material.uniformsNeedUpdate = true;
};
