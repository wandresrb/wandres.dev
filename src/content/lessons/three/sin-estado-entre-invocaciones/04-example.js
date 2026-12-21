import * as THREE from 'three';

const LADO = 256;

const opciones = {
  type: THREE.HalfFloatType,
  format: THREE.RGBAFormat,
  minFilter: THREE.NearestFilter,
  magFilter: THREE.NearestFilter,
  wrapS: THREE.ClampToEdgeWrapping,
  wrapT: THREE.ClampToEdgeWrapping,
  depthBuffer: false,
  stencilBuffer: false,
  generateMipmaps: false,
};

let leer = new THREE.WebGLRenderTarget( LADO, LADO, opciones );
let escribir = new THREE.WebGLRenderTarget( LADO, LADO, opciones );

const materialSim = new THREE.ShaderMaterial( {
  uniforms: {
    uEstado: { value: null },
    uDelta: { value: 0 },
    uTiempo: { value: 0 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
    }
  `,
  fragmentShader: `
    uniform sampler2D uEstado;
    uniform float uDelta;
    varying vec2 vUv;

    void main() {
      vec4 estado = texture2D( uEstado, vUv );
      vec2 posicion = estado.xy;
      vec2 velocidad = estado.zw;

      velocidad += vec2( 0.0, -0.6 ) * uDelta;     // gravedad
      posicion += velocidad * uDelta;

      // rebote contra el suelo
      if ( posicion.y < -1.0 ) {
        posicion.y = -1.0;
        velocidad.y = abs( velocidad.y ) * 0.7;
      }

      gl_FragColor = vec4( posicion, velocidad );
    }
  `,
} );

const quad = new THREE.Mesh( new THREE.PlaneGeometry( 2, 2 ), materialSim );
const escenaSim = new THREE.Scene().add( quad );
const camaraSim = new THREE.OrthographicCamera( -1, 1, 1, -1, 0.1, 10 );
camaraSim.position.z = 1;

function paso( dt ) {
  materialSim.uniforms.uEstado.value = leer.texture;
  materialSim.uniforms.uDelta.value = dt;

  renderer.setRenderTarget( escribir );
  renderer.render( escenaSim, camaraSim );
  renderer.setRenderTarget( null );

  const t = leer;
  leer = escribir;
  escribir = t;
}
