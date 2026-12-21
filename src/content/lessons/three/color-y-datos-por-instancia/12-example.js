material.onBeforeCompile = ( shader ) => {
  shader.vertexShader = shader.vertexShader.replace( '#include <common>', `
    #include <common>
    attribute float aFase;
  ` );
  // ...y se usa donde haga falta
};
