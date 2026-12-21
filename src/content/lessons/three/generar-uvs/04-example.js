import * as THREE from 'three';

function texturaDamero( casillas = 8, tamano = 512 ) {
  const c = document.createElement( 'canvas' );
  c.width = c.height = tamano;
  const ctx = c.getContext( '2d' );
  const paso = tamano / casillas;

  for ( let y = 0; y < casillas; y ++ ) {
    for ( let x = 0; x < casillas; x ++ ) {
      ctx.fillStyle = ( x + y ) % 2 ? '#cdd6f4' : '#45475a';
      ctx.fillRect( x * paso, y * paso, paso, paso );
    }
  }

  const t = new THREE.CanvasTexture( c );
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
