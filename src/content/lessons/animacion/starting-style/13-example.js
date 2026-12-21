// El JavaScript solo inserta. La animacion es del CSS.
function avisar(texto) {
  const el = document.createElement('div');
  el.className = 'aviso';
  el.setAttribute('role', 'status');
  el.textContent = texto;
  document.body.append(el);
}
