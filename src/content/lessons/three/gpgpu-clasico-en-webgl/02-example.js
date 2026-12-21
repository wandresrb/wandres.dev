import * as THREE from 'three';
import { GPUComputationRenderer } from 'three/addons/misc/GPUComputationRenderer.js';

const LADO = 512;                       // 512*512 = 262144 particulas
const renderer = new THREE.WebGLRenderer( { antialias: true } );

const gpu = new GPUComputationRenderer( LADO, LADO, renderer );

// 1. Texturas iniciales.
const texPos = gpu.createTexture();
const texVel = gpu.createTexture();

rellenarPosiciones( texPos );
rellenarVelocidades( texVel );

function rellenarPosiciones( textura ) {

	const datos = textura.image.data;

	for ( let i = 0; i < datos.length; i += 4 ) {

		datos[ i + 0 ] = ( Math.random() - 0.5 ) * 40;
		datos[ i + 1 ] = Math.random() * 20;
		datos[ i + 2 ] = ( Math.random() - 0.5 ) * 40;
		datos[ i + 3 ] = 1;                       // vida

	}

}

function rellenarVelocidades( textura ) {

	textura.image.data.fill( 0 );

}
