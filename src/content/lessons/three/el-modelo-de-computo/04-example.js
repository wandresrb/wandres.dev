const renderer = new THREE.WebGPURenderer( { antialias: true } );
renderer.setSize( window.innerWidth, window.innerHeight );
document.body.appendChild( renderer.domElement );

// Inicializar el backend es asincrono: pide el adaptador y el dispositivo.
await renderer.init();

// A partir de aqui, compute() sincrono es seguro.
renderer.compute( rellenar );
