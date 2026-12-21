import { equirectUV, texture, positionWorldDirection } from 'three/tsl';

material.colorNode = texture( miPanorama, equirectUV( positionWorldDirection ) );
