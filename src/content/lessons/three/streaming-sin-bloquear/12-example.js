// Compila todos los materiales necesarios para dibujar scene con camera.
await renderer.compileAsync( grupoNuevo, camera, scene );

// Solo despues, anadirlo a la escena.
scene.add( grupoNuevo );
