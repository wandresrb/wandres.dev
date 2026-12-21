function abrirPanel(panel) {
  panel.style.display = 'block';       // ya se renderiza, en estado inicial
  getComputedStyle(panel).opacity;     // evento de cambio de estilo
  panel.classList.add('visible');      // ahora si transiciona
}

function cerrarPanel(panel) {
  panel.classList.remove('visible');
  panel.addEventListener('transitionend', function fin(e) {
    if (e.target !== panel || e.propertyName !== 'opacity') return;
    panel.removeEventListener('transitionend', fin);
    panel.style.display = 'none';
  });
}
