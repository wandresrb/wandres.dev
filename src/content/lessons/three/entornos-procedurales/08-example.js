function crearEstudio() {
  const env = new THREE.Scene();

  // Caja envolvente gris oscuro: da un rebote general y evita el negro.
  const caja = new THREE.Mesh(
    new THREE.BoxGeometry( 20, 12, 20 ),
    new THREE.MeshStandardMaterial( { color: 0x1b1b20, side: THREE.BackSide } )
  );
  env.add( caja );

  // MeshBasicMaterial no tiene emissive: su color ES la salida directa.
  // Color no recorta sus componentes, asi que setRGB por encima de 1
  // produce rango dinamico alto en el render target de HalfFloatType.
  function panel( w, h, r, g, b ) {
    const mat = new THREE.MeshBasicMaterial();
    mat.color.setRGB( r, g, b );
    return new THREE.Mesh( new THREE.PlaneGeometry( w, h ), mat );
  }

  const clave = panel( 8, 6, 60, 58, 55 );     // luz principal, izquierda
  clave.position.set( -7, 5, 4 );
  clave.lookAt( 0, 1, 0 );
  env.add( clave );

  const relleno = panel( 6, 5, 12, 14, 18 );   // relleno frio, derecha
  relleno.position.set( 7, 3, 3 );
  relleno.lookAt( 0, 1, 0 );
  env.add( relleno );

  const contra = panel( 5, 3, 30, 28, 26 );    // contraluz, detras y arriba
  contra.position.set( 0, 6, -8 );
  contra.lookAt( 0, 1, 0 );
  env.add( contra );

  return env;
}

const pmrem = new THREE.PMREMGenerator( renderer );
const estudio = crearEstudio();
scene.environment = pmrem.fromScene( estudio, 0.05 ).texture;

// Liberar la geometria y los materiales temporales.
estudio.traverse( ( o ) => {
  if ( o.isMesh ) { o.geometry.dispose(); o.material.dispose(); }
} );
pmrem.dispose();
