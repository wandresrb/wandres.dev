const impactos = raycaster.intersectObject( malla );
if ( impactos.length > 0 ) {
  console.log( 'instancia', impactos[ 0 ].instanceId );
}
