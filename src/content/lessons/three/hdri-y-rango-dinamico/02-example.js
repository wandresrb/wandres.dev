import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { EXRLoader } from 'three/addons/loaders/EXRLoader.js';

const hdr = await new HDRLoader().loadAsync( '/env/estudio_2k.hdr' );
hdr.mapping = THREE.EquirectangularReflectionMapping;
