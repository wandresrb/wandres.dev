import { instancedArray, attributeArray, storage } from 'three/tsl';
import * as THREE from 'three/webgpu';

const total = 100000;

// 1. Datos por instancia: lo que usaras para dibujar N copias de una malla.
const posiciones = instancedArray( total, 'vec3' );

// 2. Datos generales: una tabla de trabajo que no se mapea a instancias.
const acumulador = attributeArray( total, 'float' );

// 3. Control total: tu construyes el atributo y decides su contenido inicial.
const datos = new Float32Array( total * 4 );
for ( let i = 0; i < total; i ++ ) datos[ i * 4 + 3 ] = 1;

const atributo = new THREE.StorageBufferAttribute( datos, 4 );
const estado = storage( atributo, 'vec4', total );
