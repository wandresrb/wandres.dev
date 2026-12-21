when (val respuesta = servicio.consultar()) {
    is Exito -> procesar(respuesta.datos)   // smart cast a Exito
    is Fallo -> registrar(respuesta.causa)
}
