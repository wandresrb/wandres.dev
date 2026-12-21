// Despues de haber renderizado al menos un cuadro con este material
const programa = renderer.properties.get( material ).currentProgram;
if ( programa ) {
  console.log( Object.keys( programa.getUniforms().map ) );
}
