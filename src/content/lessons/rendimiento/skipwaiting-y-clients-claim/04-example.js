// Uso: una barra discreta, no un dialogo modal.
vigilarActualizaciones((aplicar) => {
  const barra = document.getElementById('aviso-version');
  barra.hidden = false;
  barra.querySelector('button').addEventListener('click', aplicar, { once: true });
});
