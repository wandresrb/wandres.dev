var mensaje = "hola"

let imprimir = { print(mensaje) }

mensaje = "adios"
imprimir()   // imprime "adios", no "hola"
