// Sin apply: estado a medio configurar visible y mutable
var c = HttpClient()
c.tiempoDeEspera = 30.seconds
c.reintentos = 3
c.cabeceras["Accept"] = "application/json"

// Con apply: una expresion, un val, ningun intermedio observable
val cliente = HttpClient().apply { /* ... */ }
