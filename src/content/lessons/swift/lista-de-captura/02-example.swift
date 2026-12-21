var mensaje = "hola"

let tarde = { print(mensaje) }
let ahora = { [mensaje] in print(mensaje) }

mensaje = "adios"
tarde()   // adios
ahora()   // hola
