import * as THREE from 'three';

const jugador = new THREE.Group();
scene.add(jugador);

for (let i = 0; i < 2; i++) {
  const controlador = renderer.xr.getController(i);
  const agarre = renderer.xr.getControllerGrip(i);
  const mano = renderer.xr.getHand(i);

  // Todos van dentro del grupo del jugador para que el teleporte
  // los mueva junto con la camara
  jugador.add(controlador, agarre, mano);
}
