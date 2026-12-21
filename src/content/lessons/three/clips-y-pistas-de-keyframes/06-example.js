function clipDePuerta( nombre, duracion ) {
  const abrir = new THREE.QuaternionKeyframeTrack(
    'Puerta.quaternion',
    [ 0, duracion ],
    [
      ...new THREE.Quaternion().toArray(),                                    // cerrada
      ...new THREE.Quaternion().setFromAxisAngle(
        new THREE.Vector3( 0, 1, 0 ), Math.PI / 2 ).toArray(),                // abierta
    ]
  );

  const chirrido = new THREE.NumberKeyframeTrack(
    'PuertaSonido.volumen',
    [ 0, duracion * 0.2, duracion ],
    [ 0, 1, 0 ]
  );

  return new THREE.AnimationClip( nombre, duracion, [ abrir, chirrido ] );
}

const clip = clipDePuerta( 'abrir', 1.2 );
mixer.clipAction( clip ).play();
