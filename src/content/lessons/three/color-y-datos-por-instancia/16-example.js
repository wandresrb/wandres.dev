const alfas = new Float32Array( N ).fill( 1 );
geometria.setAttribute( 'aAlfa', new THREE.InstancedBufferAttribute( alfas, 1 ) );

// En el vertex: declarar `attribute float aAlfa;` y una `varying float vAlfa;`
// En el fragment: declarar la varying y multiplicar el alfa de salida por ella.
