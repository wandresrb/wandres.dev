import * as THREE from 'three';

const material = new THREE.ShaderMaterial( {
  defines: { OCTAVAS: 5 },
  uniforms: {
    uTiempo: { value: 0 },
    uEscala: { value: 3.0 },
    uCobertura: { value: 0.42 },
  },
  vertexShader: /* glsl */`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
    }
  `,
  fragmentShader: /* glsl */`
    uniform float uTiempo;
    uniform float uEscala;
    uniform float uCobertura;
    varying vec2 vUv;

    // Aqui van snoise, fbm y turbulencia de las lecciones anteriores

    void main() {
      vec2 p = vUv * uEscala;
      float c = nubes( p, uTiempo );
      vec3 cielo = vec3( 0.29, 0.51, 0.85 );
      vec3 nube  = vec3( 0.97, 0.97, 0.99 );
      gl_FragColor = vec4( mix( cielo, nube, c ), 1.0 );
    }
  `,
} );
