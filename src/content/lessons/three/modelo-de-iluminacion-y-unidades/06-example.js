const renderer = new THREE.WebGLRenderer( { antialias: true } );

// Desde r152 este es el valor por defecto. No lo cambies salvo que
// escribas a un render target intermedio.
renderer.outputColorSpace = THREE.SRGBColorSpace;

// Esto SI hay que ponerlo. El valor por defecto es NoToneMapping,
// que recorta a saturacion en cuanto un canal pasa de 1.0.
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
