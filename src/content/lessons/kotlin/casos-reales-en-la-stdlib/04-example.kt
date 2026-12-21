val configuracion: Configuracion
leerFichero().let { texto ->
    configuracion = analizar(texto)   // valido: el contrato garantiza una unica ejecucion
}
