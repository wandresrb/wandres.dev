// Convertir un clip a aditivo, restandole el frame de referencia.
// El frame 0 suele ser la pose neutra del personaje.
THREE.AnimationUtils.makeClipAdditive( clipMirarArriba );

const correr = mixer.clipAction( clipCorrer );
const mirar  = mixer.clipAction( clipMirarArriba );

correr.play();

mirar.play();
mirar.setEffectiveWeight( 0.8 );   // 80 % del gesto, sumado encima
