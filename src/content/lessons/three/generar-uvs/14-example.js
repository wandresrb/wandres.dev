let u = Math.atan2( v.z, - v.x ) / ( Math.PI * 2 );
if ( u < 0 ) u += 1;
const w = ( pos.getY( i ) - min.y ) / ( max.y - min.y || 1 );
