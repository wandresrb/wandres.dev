// Legítimo: la cadena es literal y se valida al escribirla, no en ejecución.
let base = URL(string: "https://api.ejemplo.com/v1")!

// Legítimo: el recurso viaja dentro del binario; si falta, la compilación está rota.
let icono = UIImage(named: "logo")!

// Ilegítimo: depende del contenido de la respuesta, que no controlas.
let nombre = json["nombre"] as! String
