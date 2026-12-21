// Iluminar y ver son decisiones separadas. Esto es perfectamente valido:
scene.environment = pmrem.fromEquirectangular( hdrPequeno ).texture;
scene.background = new THREE.Color( 0x101014 );   // fondo liso, iluminacion de HDRI

// Y esto tambien, aunque es lo que casi nadie quiere:
scene.background = hdrGrande;                     // se ve el HDRI, no ilumina
scene.environment = null;                         // los metales salen negros
