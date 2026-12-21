import * as THREE from 'three';

function rectanguloRedondeado( ancho, alto, radio ) {
  const s = new THREE.Shape();
  const x = - ancho / 2;
  const y = - alto / 2;

  s.moveTo( x + radio, y );
  s.lineTo( x + ancho - radio, y );
  s.quadraticCurveTo( x + ancho, y, x + ancho, y + radio );
  s.lineTo( x + ancho, y + alto - radio );
  s.quadraticCurveTo( x + ancho, y + alto, x + ancho - radio, y + alto );
  s.lineTo( x + radio, y + alto );
  s.quadraticCurveTo( x, y + alto, x, y + alto - radio );
  s.lineTo( x, y + radio );
  s.quadraticCurveTo( x, y, x + radio, y );

  return s;
}

const forma = rectanguloRedondeado( 3, 2, 0.4 );

// Un agujero circular en el centro, recorrido en sentido contrario.
forma.holes.push( new THREE.Path().absarc( 0, 0, 0.4, 0, Math.PI * 2, true ) );
