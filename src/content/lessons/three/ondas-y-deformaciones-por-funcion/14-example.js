const uniformsCompartidos = {
  uTiempo: { value: 0 },
};

const material = new THREE.ShaderMaterial( {
  uniforms: uniformsCompartidos,
  vertexShader: vertexOndas,
  fragmentShader: fragmentAgua,
} );

// El mismo desplazamiento, pero escribiendo profundidad empaquetada
mesh.customDepthMaterial = new THREE.ShaderMaterial( {
  uniforms: uniformsCompartidos,          // el MISMO objeto: se actualizan juntos
  vertexShader: vertexOndas,
  fragmentShader: /* glsl */`
    #include <packing>
    void main() {
      gl_FragColor = packDepthToRGBA( gl_FragCoord.z );
    }
  `,
} );

mesh.castShadow = true;
mesh.receiveShadow = true;
