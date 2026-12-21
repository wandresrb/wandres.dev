material.onBeforeCompile = ( shader ) => {
  // ...los replace...
  console.log( shader.vertexShader );   // el orden de los chunks, en tu versión concreta
};
