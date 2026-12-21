import * as THREE from 'three/webgpu';
import {
	Fn, instancedArray, instanceIndex, uniform,
	vec3, float, hash, uv, shapeCircle, If
} from 'three/tsl';

const total = 300000;

const posiciones = instancedArray( total, 'vec3' );
const velocidades = instancedArray( total, 'vec3' );
const colores = instancedArray( total, 'vec3' );

const gravedad = uniform( - 0.00098 );
const rebote = uniform( 0.8 );
const rozamiento = uniform( 0.99 );
const tamano = uniform( 0.1 );

// --- Kernels ---

const inicializar = Fn( () => {

	const p = posiciones.element( instanceIndex );
	const c = colores.element( instanceIndex );

	const lado = Math.floor( Math.sqrt( total ) );
	const x = instanceIndex.mod( lado );
	const z = instanceIndex.div( lado );

	p.x = float( lado / 2 ).sub( float( x ) ).mul( 0.2 );
	p.y = hash( instanceIndex ).mul( 10 );
	p.z = float( lado / 2 ).sub( float( z ) ).mul( 0.2 );

	c.x = hash( instanceIndex );
	c.y = hash( instanceIndex.add( 2 ) );
	c.z = hash( instanceIndex.add( 5 ) );

} )().compute( total ).setName( 'Inicializar' );

const actualizar = Fn( () => {

	const p = posiciones.element( instanceIndex );
	const v = velocidades.element( instanceIndex );

	v.addAssign( vec3( 0, gravedad, 0 ) );
	p.addAssign( v );
	v.mulAssign( rozamiento );

	If( p.y.lessThan( 0 ), () => {

		p.y = float( 0 );
		v.y = v.y.negate().mul( rebote );
		v.x = v.x.mul( 0.9 );
		v.z = v.z.mul( 0.9 );

	} );

} )().compute( total ).setName( 'Actualizar' );

// --- Render desde el mismo buffer ---

const material = new THREE.SpriteNodeMaterial();
material.positionNode = posiciones.toAttribute();
material.colorNode = uv().mul( colores.element( instanceIndex ) );
material.scaleNode = tamano;
material.opacityNode = shapeCircle();
material.transparent = true;
material.alphaToCoverage = true;

const particulas = new THREE.Sprite( material );
particulas.count = total;
particulas.frustumCulled = false;
scene.add( particulas );

// --- Arranque ---

await renderer.init();
renderer.compute( inicializar );

renderer.setAnimationLoop( () => {

	renderer.compute( actualizar );
	renderer.render( scene, camera );

} );
