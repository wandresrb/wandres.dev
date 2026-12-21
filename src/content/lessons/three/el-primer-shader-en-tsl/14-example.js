const uTinte = uniform( new THREE.Color( 0xff7a3d ) );
material.colorNode = mix( color( 0x1f4fd8 ), uTinte, onda );

// Mas tarde:
uTinte.value.set( 0x33ff88 );
