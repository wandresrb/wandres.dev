import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const suelta = indexada.toNonIndexed();          // duplica todo, quita el índice
const fusionada = mergeVertices( suelta, 1e-4 ); // vuelve a indexar por proximidad
