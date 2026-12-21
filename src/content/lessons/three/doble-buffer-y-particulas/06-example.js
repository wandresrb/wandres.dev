import * as THREE from 'three/webgpu';
import { Fn, instancedArray, instanceIndex, uniform, float, If } from 'three/tsl';

const total = 512 * 512;

const bufferA = instancedArray( total, 'float' );
const bufferB = instancedArray( total, 'float' );

const decaimiento = uniform( 0.995 );

// Fabrica de kernels: recibe origen y destino, devuelve un nodo de computo.
function crearPaso( origen, destino ) {

	return Fn( () => {

		const izq = origen.element( instanceIndex.sub( 1 ).max( 0 ) );
		const cen = origen.element( instanceIndex );
		const der = origen.element( instanceIndex.add( 1 ).min( total - 1 ) );

		const media = izq.add( cen.mul( 2 ) ).add( der ).mul( 0.25 );

		destino.element( instanceIndex ).assign( media.mul( decaimiento ) );

	} )().compute( total );

}

const pasoAB = crearPaso( bufferA, bufferB ).setName( 'Difusion A a B' );
const pasoBA = crearPaso( bufferB, bufferA ).setName( 'Difusion B a A' );
