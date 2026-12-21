import { rand, hash, triNoise3D, checker } from 'three/tsl';

const aleatorio = rand( uv() );          // pseudoaleatorio determinista desde un vec2
const tablero  = checker( uv().mul( 8 ) ); // patron de damas
