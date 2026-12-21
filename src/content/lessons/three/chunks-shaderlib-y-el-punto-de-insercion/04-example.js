shader.fragmentShader = shader.fragmentShader.replace(
  '#include <common>',
  `#include <common>
   uniform vec3 uTinte;
   varying vec3 vPosLocal;`
);
