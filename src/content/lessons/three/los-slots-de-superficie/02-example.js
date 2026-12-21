import { color, uv, mix, texture } from 'three/tsl';

material.colorNode = color( 0xff6622 );
material.colorNode = mix( color( 0x1f4fd8 ), color( 0xff7a3d ), uv().y );
material.colorNode = texture( miTextura ).mul( color( 0xffddaa ) );
