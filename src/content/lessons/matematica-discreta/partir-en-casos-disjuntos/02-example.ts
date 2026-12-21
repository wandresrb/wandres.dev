type Respuesta =
  | { tipo: 'ok'; cuerpo: 'vacio' | 'json' }
  | { tipo: 'fallo'; codigo: 404 | 500 | 503 }
// 2 + 3 = 5 valores distintos habitan este tipo
