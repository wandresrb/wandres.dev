material.onBeforeCompile = ( shader ) => {

  shader.uniforms.uTime = uTime;

  shader.vertexShader = inyectar(
    shader.vertexShader,
    '#include <common>',
    `#include <common>\nuniform float uTime;`,
    'onda/decl'
  );

  shader.vertexShader = inyectar(
    shader.vertexShader,
    '#include <begin_vertex>',
    `#include <begin_vertex>\ntransformed.y += sin( transformed.x * 3.0 + uTime ) * 0.15;`,
    'onda/vertice'
  );

};
