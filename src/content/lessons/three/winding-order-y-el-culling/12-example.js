// 1. ¿Es el winding? Si con esto aparece, sí.
material.side = THREE.DoubleSide;

// 2. ¿Hacia dónde miran las normales?
material = new THREE.MeshNormalMaterial( { side: THREE.DoubleSide } );

// 3. ¿Y los triángulos, están donde creo?
material.wireframe = true;
