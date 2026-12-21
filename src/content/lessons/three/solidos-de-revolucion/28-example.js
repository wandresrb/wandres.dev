function segmentosNecesarios( radioMundo, radioPantallaEnPixeles, toleranciaPx = 0.5 ) {
  // Desviación relativa admisible: tolerancia en píxeles sobre el radio en píxeles.
  const relativa = toleranciaPx / radioPantallaEnPixeles;
  return Math.max( 3, Math.ceil( Math.PI / Math.acos( 1 - relativa ) ) );
}

// Un cilindro que ocupa 100 px de radio en pantalla:
segmentosNecesarios( 1, 100 );   // 32
segmentosNecesarios( 1, 25 );    // 16
segmentosNecesarios( 1, 8 );     // 9
