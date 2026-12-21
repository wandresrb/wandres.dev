import { MathUtils } from 'three';

// damp( x, y, lambda, dt ) === lerp( x, y, 1 - Math.exp( - lambda * dt ) )
camera.position.x = MathUtils.damp( camera.position.x, destino.x, 6, dt );
