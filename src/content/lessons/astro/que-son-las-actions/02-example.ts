// El ritual antiguo: una URL como cadena y un JSON sin tipos
const res = await fetch('/api/crear-tarea', {
  method: 'POST',
  body: JSON.stringify({ titulo: 'Comprar pan' }),
});
const data = await res.json(); // any: el cable borro el tipo
