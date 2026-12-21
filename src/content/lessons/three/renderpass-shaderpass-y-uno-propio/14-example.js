import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

class RastroPass extends Pass {

  constructor( persistencia = 0.85 ) {

    super();

    this.uniforms = {
      tActual:      { value: null },
      tPrevio:      { value: null },
      uPersistencia: { value: persistencia }
    };

    this.material = new THREE.ShaderMaterial( {
      uniforms: this.uniforms,
      vertexShader: /* glsl */`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        }
      `,
      fragmentShader: /* glsl */`
        uniform sampler2D tActual;
        uniform sampler2D tPrevio;
        uniform float uPersistencia;
        varying vec2 vUv;

        void main() {
          vec4 a = texture2D( tActual, vUv );
          vec4 p = texture2D( tPrevio, vUv );
          gl_FragColor = max( a, p * uPersistencia );
        }
      `
    } );

    this.quad = new FullScreenQuad( this.material );

    // Historia: un render target propio que sobrevive entre frames.
    this.historia = new THREE.WebGLRenderTarget( 1, 1, { type: THREE.HalfFloatType } );

    // Material de copia para refrescar la historia.
    this.copiaMaterial = new THREE.MeshBasicMaterial();
    this.quadCopia = new FullScreenQuad( this.copiaMaterial );

  }

  render( renderer, writeBuffer, readBuffer /*, deltaTime, maskActive */ ) {

    this.uniforms.tActual.value = readBuffer.texture;
    this.uniforms.tPrevio.value = this.historia.texture;

    // 1. Mezcla actual + historia hacia el buffer de escritura.
    renderer.setRenderTarget( this.renderToScreen ? null : writeBuffer );
    if ( this.clear ) renderer.clear();
    this.quad.render( renderer );

    // 2. Guarda el resultado como nueva historia.
    this.copiaMaterial.map = this.renderToScreen ? readBuffer.texture : writeBuffer.texture;
    renderer.setRenderTarget( this.historia );
    this.quadCopia.render( renderer );

  }

  setSize( width, height ) {

    this.historia.setSize( width, height );

  }

  dispose() {

    this.historia.dispose();
    this.material.dispose();
    this.copiaMaterial.dispose();
    this.quad.dispose();
    this.quadCopia.dispose();

  }

}
