textura.wrapS = THREE.RepeatWrapping;          // se repite en horizontal
textura.wrapT = THREE.ClampToEdgeWrapping;     // el último téxel se estira
// también existe THREE.MirroredRepeatWrapping
textura.repeat.set( 4, 4 );                    // multiplica las UVs
textura.offset.set( 0.25, 0 );                 // las desplaza
