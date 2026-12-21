const material = new THREE.ShaderMaterial( {
  uniforms: {
    uTiempo:     { value: 0 },
    uIntensidad: { value: 1.5 },
    uResolucion: { value: new THREE.Vector2() },
    uColorA:     { value: new THREE.Color( '#89b4fa' ) },
    uMatriz:     { value: new THREE.Matrix3() },
    uMapa:       { value: textura },
    uPuntos:     { value: [ new THREE.Vector3(), new THREE.Vector3() ] },
  },
  vertexShader,
  fragmentShader,
} );
