// Mal: modifica el arbol mientras lo recorre.
scene.traverse((nodo) => {
  if (nodo.userData.temporal) nodo.removeFromParent();
});

// Bien: recoger primero, actuar despues.
const aEliminar = [];
scene.traverse((nodo) => {
  if (nodo.userData.temporal) aEliminar.push(nodo);
});
for (const nodo of aEliminar) nodo.removeFromParent();
