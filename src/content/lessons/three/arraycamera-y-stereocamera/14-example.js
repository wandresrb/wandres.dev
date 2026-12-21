const marcaIzquierda = new THREE.Mesh( geometria, material );
marcaIzquierda.layers.set( 1 );    // exclusivo del ojo izquierdo
scene.add( marcaIzquierda );
