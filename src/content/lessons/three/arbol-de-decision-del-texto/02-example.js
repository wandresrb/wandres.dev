// Un valor numerico que cambia sin reconstruir nada
const canvas = document.createElement( 'canvas' );
canvas.width = 256;
canvas.height = 64;
const ctx = canvas.getContext( '2d' );
const textura = new THREE.CanvasTexture( canvas );
textura.colorSpace = THREE.SRGBColorSpace;

const sprite = new THREE.Sprite(
  new THREE.SpriteMaterial( { map: textura, transparent: true } )
);
sprite.scale.set( 1.0, 0.25, 1 );

function actualizarValor( v ) {
  ctx.clearRect( 0, 0, 256, 64 );
  ctx.font = '600 40px system-ui, sans-serif';
  ctx.fillStyle = '#a6e3a1';
  ctx.textBaseline = 'middle';
  ctx.fillText( v.toFixed( 1 ) + ' rpm', 8, 32 );
  textura.needsUpdate = true;   // el unico coste es una subida de 64 KB
}
