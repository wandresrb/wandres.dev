const material = new THREE.ShaderMaterial( {
  defines: {
    OCTAVAS: 5,
    MAX_PASOS: 64,
    USAR_NIEBLA: true,
    MODO_BARATO: false,     // false se omite: no genera ninguna linea
  },
  uniforms: { uTiempo: { value: 0 } },
  vertexShader,
  fragmentShader,
} );
