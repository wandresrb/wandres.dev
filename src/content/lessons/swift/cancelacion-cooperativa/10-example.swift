await escribirCabecera()      // seccion critica: no se comprueba nada
await escribirCuerpo()
await cerrarFichero()
try Task.checkCancellation()  // frontera segura: aqui si
