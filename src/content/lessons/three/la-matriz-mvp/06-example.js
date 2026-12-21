import * as THREE from 'three';

const material = new THREE.ShaderMaterial({
  uniforms: { uColor: { value: new THREE.Color(0xcba6f7) } },
  vertexShader: `
    varying vec3 vPosicionMundo;
    varying vec3 vNormalMundo;

    void main() {
      // Posicion en espacio de mundo: cuarta componente uno, es un punto.
      vec4 mundo = modelMatrix * vec4(position, 1.0);
      vPosicionMundo = mundo.xyz;

      // Normal en espacio de mundo: cuarta componente cero, es una direccion.
      vNormalMundo = normalize((modelMatrix * vec4(normal, 0.0)).xyz);

      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform vec3 uColor;
    varying vec3 vPosicionMundo;
    varying vec3 vNormalMundo;

    void main() {
      vec3 haciaCamara = normalize(cameraPosition - vPosicionMundo);
      float fresnel = pow(1.0 - max(dot(normalize(vNormalMundo), haciaCamara), 0.0), 3.0);
      gl_FragColor = vec4(uColor * (0.2 + fresnel), 1.0);
    }
  `,
});

export default material;
