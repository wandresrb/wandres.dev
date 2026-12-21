import { SimplifyModifier } from 'three/addons/modifiers/SimplifyModifier.js';

const modificador = new SimplifyModifier();

function construirLOD( mallaAlta, material ) {

	const lod = new THREE.LOD();
	const geo = mallaAlta.geometry;
	const vertices = geo.getAttribute( 'position' ).count;

	lod.addLevel( mallaAlta, 0 );

	// El segundo argumento es cuantos vertices ELIMINAR, no cuantos dejar.
	const media = modificador.modify( geo, Math.floor( vertices * 0.6 ) );
	lod.addLevel( new THREE.Mesh( media, material ), 30, 0.1 );

	const baja = modificador.modify( geo, Math.floor( vertices * 0.9 ) );
	lod.addLevel( new THREE.Mesh( baja, material ), 90, 0.1 );

	return lod;

}
