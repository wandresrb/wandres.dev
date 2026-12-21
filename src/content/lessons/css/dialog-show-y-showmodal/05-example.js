const dlg = document.querySelector('#confirmar');

dlg.addEventListener('close', () => {
  if (dlg.returnValue === 'eliminar') eliminarSeleccion();
});

document.querySelector('#borrar').addEventListener('click', () => {
  dlg.showModal();
});
