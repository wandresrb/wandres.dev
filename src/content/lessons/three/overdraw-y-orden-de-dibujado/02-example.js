// Si esto multiplica el framerate, el cuello esta en el fragment shader
// o en el ancho de banda, no en la CPU ni en la geometria.
renderer.setPixelRatio(1);
renderer.setSize(window.innerWidth / 2, window.innerHeight / 2, false);
renderer.domElement.style.width = '100%';
renderer.domElement.style.height = '100%';
