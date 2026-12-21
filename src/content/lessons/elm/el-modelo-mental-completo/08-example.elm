-- Lo que el compilador impide, expresado como codigo que no existe.
--
--   update no tiene sintaxis para ejecutar una peticion.
--   case of no compila si falta una rama del tipo.
--   no hay ningun valor nulo que colocar en un campo.
--   no hay llamada directa a JavaScript, solo mensajes que cruzan.

-- Lo unico que si compila: devolver la descripcion y el mensaje de vuelta.
Reintentar ->
    ( { modelo | informe = Cargando }, pedirInforme modelo.id )
