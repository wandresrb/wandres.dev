import { color, oscSine, uv, smoothstep } from 'three/tsl';

// Una banda que late.
const banda = smoothstep( 0.48, 0.5, uv().y ).mul( smoothstep( 0.52, 0.5, uv().y ) );
material.emissiveNode = color( 0x33ffcc ).mul( banda ).mul( oscSine().mul( 0.5 ).add( 0.5 ) );
