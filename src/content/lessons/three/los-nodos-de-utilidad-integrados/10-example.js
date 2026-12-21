import { triplanarTexture, texture, float } from 'three/tsl';

material.colorNode = triplanarTexture( texture( miTextura ), null, null, float( 0.5 ) );
