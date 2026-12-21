const largo = gltf.animations[ 0 ];   // 0 a 20 s, todo seguido

// subclip( clipOrigen, nombre, frameInicio, frameFin, fps )
const idle    = THREE.AnimationUtils.subclip( largo, 'idle',    0,   60, 30 );
const andar   = THREE.AnimationUtils.subclip( largo, 'andar',  61,  120, 30 );
const correr  = THREE.AnimationUtils.subclip( largo, 'correr', 121, 180, 30 );
