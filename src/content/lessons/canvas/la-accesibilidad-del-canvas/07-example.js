function anunciar(texto) {
  const p = document.getElementById('estado');
  if (p.textContent !== texto) p.textContent = texto;   // repetir el mismo texto no anuncia
}
anunciar('Sensor 14 en alerta. 3 sensores en alerta de 40.');
