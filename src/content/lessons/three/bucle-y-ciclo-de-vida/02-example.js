// El estado que el bucle lee. No es reactivo a proposito.
const control = {
  velocidad: 1,
  color: new THREE.Color(0xffffff),
  objetivo: new THREE.Vector3(),
  pausado: false,
};

// El bucle solo lee
function frame(marca) {
  reloj.update(marca);            // el reloj avanza aunque la escena este pausada
  if (control.pausado) return;
  const dt = reloj.getDelta();
  malla.rotation.y += dt * control.velocidad;
  malla.material.color.copy(control.color);
  renderer.render(scene, camera);
}
