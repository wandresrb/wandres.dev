// Leer el color del mapa de la malla en el punto tocado, desde JavaScript.
const textura = hit.object.material.map;
const img = textura.image;

const lienzo = document.createElement( 'canvas' );
lienzo.width = img.width;
lienzo.height = img.height;

const ctx = lienzo.getContext( '2d', { willReadFrequently: true } );
ctx.drawImage( img, 0, 0 );

const px = Math.floor( hit.uv.x * img.width );
const py = Math.floor( ( 1 - hit.uv.y ) * img.height );   // ojo al eje V

const [ r, g, b ] = ctx.getImageData( px, py, 1, 1 ).data;
