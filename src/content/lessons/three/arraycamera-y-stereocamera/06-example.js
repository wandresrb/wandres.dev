const estereo = new THREE.StereoCamera();
estereo.aspect = 1;        // multiplica el aspecto de la cámara de entrada
estereo.eyeSep = 0.064;    // separación interpupilar en metros
// estereo.cameraL y estereo.cameraR son PerspectiveCamera ya construidas
estereo.update( camera );  // recalcula las dos a partir de una cámara normal
