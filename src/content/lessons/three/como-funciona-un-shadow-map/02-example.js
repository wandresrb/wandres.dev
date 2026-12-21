// Lo que hace LightShadow.updateMatrices, simplificado.

// 1. La camara de la sombra se coloca en la luz y mira al target.
shadowCamera.position.copy( posicionMundoDeLaLuz );
shadowCamera.lookAt( posicionMundoDelTarget );
shadowCamera.updateMatrixWorld();

// 2. Proyeccion por vista: mundo -> clip space de la luz, en [-1, 1].
projScreenMatrix.multiplyMatrices(
  shadowCamera.projectionMatrix,
  shadowCamera.matrixWorldInverse
);

// 3. Matriz de sesgo: remapea [-1, 1] a [0, 1] en X e Y (y en Z para WebGL).
shadowMatrix.set(
  0.5, 0.0, 0.0, 0.5,
  0.0, 0.5, 0.0, 0.5,
  0.0, 0.0, 0.5, 0.5,
  0.0, 0.0, 0.0, 1.0
);

// 4. La composicion final: mundo -> coordenadas de textura del shadow map.
shadowMatrix.multiply( projScreenMatrix );
