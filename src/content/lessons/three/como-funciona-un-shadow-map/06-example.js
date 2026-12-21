// 1. El renderizador tiene que hacer el pase extra.
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

// 2. La luz tiene que generar un mapa.
sol.castShadow = true;

// 3. Cada objeto declara su papel, y son independientes.
cubo.castShadow = true;     // aparece en el pase 1, ocluye
cubo.receiveShadow = true;  // su material lee el mapa en el pase 2
suelo.receiveShadow = true; // el suelo recibe pero no proyecta
