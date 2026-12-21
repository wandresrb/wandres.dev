dlg.addEventListener('cancel', (e) => {
  if (hayCambiosSinGuardar()) e.preventDefault();
});
