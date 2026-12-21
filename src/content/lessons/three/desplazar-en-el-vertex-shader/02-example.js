import * as THREE from 'three';

const material = new THREE.ShaderMaterial( {
  uniforms: {
    uTiempo: { value: 0 },
    uAmplitud: { value: 0.6 },
    uColor: { value: new THREE.Color( 0x89b4fa ) }
  },
  vertexShader: `
    uniform float uTiempo;
    uniform float uAmplitud;
    varying float vAltura;

    void main() {
      vec3 p = position;
      p.y += sin( p.x * 0.6 + uTiempo ) * cos( p.z * 0.4 - uTiempo * 0.7 ) * uAmplitud;
      vAltura = p.y;
      gl_Position = projectionMatrix * modelViewMatrix * vec4( p, 1.0 );
    }
  `,
  fragmentShader: `
    uniform vec3 uColor;
    varying float vAltura;

    void main() {
      gl_FragColor = vec4( uColor * ( 0.6 + vAltura * 0.4 ), 1.0 );
    }
  `
} );
