const lienzo = renderer.domElement;

lienzo.addEventListener(
  'webglcontextlost',
  (evento) => {
    // Sin preventDefault, el navegador NO intentara restaurar el contexto
    evento.preventDefault();

    renderer.setAnimationLoop(null);
    mostrarAviso('Se ha interrumpido la aceleración gráfica. Restaurando…');
  },
  false,
);

lienzo.addEventListener(
  'webglcontextrestored',
  () => {
    ocultarAviso();
    // Los recursos de GPU se han perdido. Three vuelve a subir geometrias,
    // texturas y programas la proxima vez que se usen, pero el estado
    // del renderer hay que reponerlo.
    reponerEstadoDelRenderer();
    renderer.setAnimationLoop(frame);
  },
  false,
);
