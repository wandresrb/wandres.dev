// commonMain: esto no compila y el motivo no es un fallo del compilador
fun leerConfiguracion(): String = java.io.File("app.conf").readText()
