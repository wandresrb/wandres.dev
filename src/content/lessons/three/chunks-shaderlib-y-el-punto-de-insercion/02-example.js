import { ShaderChunk, ShaderLib } from 'three';

// Todos los chunks disponibles, ordenados.
console.log( Object.keys( ShaderChunk ).sort() );

// El vertex shader completo de MeshStandardMaterial, sin expandir.
console.log( ShaderLib.physical.vertexShader );

// El contenido literal de un chunk concreto.
console.log( ShaderChunk.lights_fragment_begin );
