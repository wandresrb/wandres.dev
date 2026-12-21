import { uv, mix, color } from 'three/tsl';

const gradiente = mix( color( 0x2266ff ), color( 0xff6622 ), uv().x );
