import { oscSine, oscSquare, oscTriangle, oscSawtooth } from 'three/tsl';

material.emissiveNode = color( 0x33ffcc ).mul( oscSine() );
material.emissiveNode = color( 0xff2244 ).mul( oscSquare( time.mul( 4 ) ) );
