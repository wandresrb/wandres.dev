// BOMBA: el servidor no puede leer localStorage. Render neutro alli,
// tema real aqui, y los arboles no coinciden.
function Tema() {
  const oscuro = localStorage.getItem('tema') === 'oscuro' // undefined en servidor
  return <html data-tema={oscuro ? 'oscuro' : 'claro'} />
}
