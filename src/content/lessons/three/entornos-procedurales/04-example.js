import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const pmrem = new THREE.PMREMGenerator( renderer );
const habitacion = new RoomEnvironment();

scene.environment = pmrem.fromScene( habitacion, 0.04 ).texture;

// Los dos son desechables: su informacion ya vive en el PMREM.
habitacion.dispose();
pmrem.dispose();
