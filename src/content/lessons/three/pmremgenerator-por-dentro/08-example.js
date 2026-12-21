const pmrem = new THREE.PMREMGenerator( renderer );

// Opcional pero recomendado: compila el shader mientras se descarga el HDRI.
pmrem.compileEquirectangularShader();

const hdr = await new HDRLoader().loadAsync( '/env/taller_1k.hdr' );

// Devuelve un WebGLRenderTarget; lo que se asigna es su .texture
const target = pmrem.fromEquirectangular( hdr );
scene.environment = target.texture;

// El HDRI original ya no hace falta: su informacion esta en el PMREM.
hdr.dispose();

// El generador tampoco, si no vas a generar mas entornos.
pmrem.dispose();
