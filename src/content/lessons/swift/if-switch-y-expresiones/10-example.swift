// Antes: variable mutable esperando a que alguien la llene
var etiqueta: String
switch codigo {
case 200: etiqueta = "ok"
case 404: etiqueta = "no encontrado"
default:  etiqueta = "desconocido"
}

// Ahora: constante inicializada de una vez
let etiqueta = switch codigo {
case 200: "ok"
case 404: "no encontrado"
default:  "desconocido"
}

let limite = if esPremium { 1_000 } else { 100 }
