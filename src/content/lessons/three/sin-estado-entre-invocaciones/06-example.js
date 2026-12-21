function crearEstadoInicial( lado ) {
  const datos = new Float32Array( lado * lado * 4 );
  for ( let i = 0; i < lado * lado; i ++ ) {
    datos[ i * 4 + 0 ] = ( Math.random() - 0.5 ) * 2;   // posicion x
    datos[ i * 4 + 1 ] = Math.random() * 2;             // posicion y
    datos[ i * 4 + 2 ] = ( Math.random() - 0.5 ) * 0.4; // velocidad x
    datos[ i * 4 + 3 ] = 0;                             // velocidad y
  }
  const textura = new THREE.DataTexture(
    datos, lado, lado, THREE.RGBAFormat, THREE.FloatType
  );
  textura.needsUpdate = true;
  return textura;
}
