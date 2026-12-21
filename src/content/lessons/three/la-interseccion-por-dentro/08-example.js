// Interpolar un atributo propio, por ejemplo un peso de terreno.
const attr = hit.object.geometry.getAttribute( 'humedad' );
const { a, b, c } = hit.face;
const { x, y, z } = hit.barycoord;

const humedad =
	attr.getX( a ) * x +
	attr.getX( b ) * y +
	attr.getX( c ) * z;
