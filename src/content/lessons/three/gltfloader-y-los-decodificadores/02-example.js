import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

export function crearCargador( renderer ) {
  // Draco: binarios en /draco/, copiados de three/examples/jsm/libs/draco/
  const draco = new DRACOLoader()
    .setDecoderPath( '/draco/' )
    .preload();                  // arranca la descarga del wasm ya

  // KTX2: binarios en /basis/, copiados de three/examples/jsm/libs/basis/
  // detectSupport necesita el renderer para saber que formatos admite la GPU.
  const ktx2 = new KTX2Loader()
    .setTranscoderPath( '/basis/' )
    .detectSupport( renderer );

  const loader = new GLTFLoader()
    .setDRACOLoader( draco )
    .setKTX2Loader( ktx2 )
    .setMeshoptDecoder( MeshoptDecoder );

  return { loader, draco, ktx2 };
}
