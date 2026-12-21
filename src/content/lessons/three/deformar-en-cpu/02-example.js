const pos = geometria.getAttribute( 'position' );

const x = pos.getX( i );
const y = pos.getY( i );
const z = pos.getZ( i );

pos.setY( i, y + 0.5 );
pos.setXYZ( i, x, y, z );

pos.needsUpdate = true;   // una sola vez, al final del bucle
