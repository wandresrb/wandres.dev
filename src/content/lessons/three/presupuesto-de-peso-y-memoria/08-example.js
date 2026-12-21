import * as BufferGeometryUtils from 'three/addons/utils/BufferGeometryUtils.js';

const indexada = BufferGeometryUtils.mergeVertices(geometria, 1e-4);
console.log(geometria.attributes.position.count, '->', indexada.attributes.position.count);
