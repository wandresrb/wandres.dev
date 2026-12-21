// 3. No capturar: pasar por parametro en vez de por cierre.
window.addEventListener('scroll', crearContador(contador));

function crearContador(estado) {   // ambito propio, no ve `enorme`
  return () => estado.valor++;
}
