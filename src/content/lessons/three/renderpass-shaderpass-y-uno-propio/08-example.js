import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const ViñeteoShader = {

  uniforms: {
    tDiffuse:    { value: null },
    uIntensidad: { value: 1.0 },
    uSuavidad:   { value: 0.6 }
  },

  vertexShader: /* glsl */`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
    }
  `,

  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse;
    uniform float uIntensidad;
    uniform float uSuavidad;
    varying vec2 vUv;

    void main() {
      vec4 col = texture2D( tDiffuse, vUv );

      // Distancia radial al centro, corregida para que el vinieteo sea circular.
      float d = length( vUv - 0.5 ) * 1.4142;
      float v = smoothstep( 1.0, 1.0 - uSuavidad, d );

      col.rgb *= mix( 1.0, v, uIntensidad );
      gl_FragColor = col;
    }
  `

};

const vinieteo = new ShaderPass( ViñeteoShader );
composer.addPass( vinieteo );

// Actualizar en caliente:
vinieteo.uniforms.uIntensidad.value = 0.8;
