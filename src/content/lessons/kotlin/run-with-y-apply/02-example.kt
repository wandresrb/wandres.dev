val cliente = HttpClient().apply {
    tiempoDeEspera = 30.seconds
    reintentos = 3
    cabeceras["Accept"] = "application/json"
    interceptores += Registro(nivel = Nivel.BASICO)
}
