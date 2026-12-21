const trivial = new THREE.MeshBasicMaterial( { color: 0x808080 } );

// Un interruptor para comparar en caliente.
scene.overrideMaterial = pruebaActiva ? trivial : null;
