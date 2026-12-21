// evaluando: primero se prueba el candidato con guard, luego el de reserva
REINTENTAR: [
  { target: 'cargando', guard: 'quedanIntentos' }, // se toma si el predicado pasa
  { target: 'error' }, // si no, cae aqui
],
