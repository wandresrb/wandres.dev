import * as THREE from 'three';

// Perfil de una copa: radio variable a lo largo de la altura.
const perfil = [];
for ( let i = 0; i <= 24; i ++ ) {
  const t = i / 24;
  const radio = 0.15 + 0.55 * Math.pow( Math.sin( t * Math.PI * 0.85 ), 1.6 );
  perfil.push( new THREE.Vector2( radio, t * 2 ) );
}

const copa = new THREE.LatheGeometry( perfil, 48 );
