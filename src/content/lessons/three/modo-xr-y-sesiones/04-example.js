const jugador = new THREE.Group();
jugador.add(camera);
scene.add(jugador);

// Teleporte: mueve el grupo, no la camara
function teleportar(destino) {
  jugador.position.copy(destino);
}
