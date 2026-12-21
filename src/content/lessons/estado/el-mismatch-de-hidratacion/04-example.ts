// ROMPE EL CONTRATO: tres entradas que el servidor no comparte
function Cabecera() {
  const ahora = Date.now()                       // tiempo
  const id = Math.random().toString(36)          // azar
  const ancho = window.innerWidth                // entorno del navegador
  return { ahora, id, ancho }
}
