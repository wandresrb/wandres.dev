const material = new THREE.MeshStandardMaterial( { color: 0x89b4fa, flatShading: true } );
material.onBeforeCompile = /* solo el parche de begin_vertex, sin tocar las normales */;
