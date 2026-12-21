const material = new THREE.ShaderMaterial( {
  uniforms: {
    uColorA: { value: new THREE.Color( '#89b4fa' ) },
    uColorB: { value: new THREE.Color( '#cba6f7' ) },
  },
  vertexShader,
  fragmentShader,
} );
