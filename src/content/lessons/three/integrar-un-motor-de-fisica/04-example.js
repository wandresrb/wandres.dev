import RAPIER from '@dimforge/rapier3d-compat';

// Sin esto, cualquier uso de RAPIER lanza un error opaco de wasm.
await RAPIER.init();

const gravedad = { x: 0, y: - 9.81, z: 0 };
const mundo = new RAPIER.World( gravedad );
