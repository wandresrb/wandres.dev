function crearMapaDeAlturas( lado, funcion ) {
  const datos = new Float32Array( lado * lado );
  for ( let y = 0; y < lado; y ++ ) {
    for ( let x = 0; x < lado; x ++ ) {
      datos[ y * lado + x ] = funcion( x / lado, y / lado );
    }
  }
  const textura = new THREE.DataTexture(
    datos, lado, lado, THREE.RedFormat, THREE.FloatType
  );
  textura.minFilter = THREE.LinearFilter;
  textura.magFilter = THREE.LinearFilter;
  textura.needsUpdate = true;
  return textura;
}
