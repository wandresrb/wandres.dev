let informe = Informe()
await archivo.guardar(informe)     // aqui se transfiere la region
informe.lineas.append("c")         // error: uso posterior a la transferencia
print(informe.lineas.count)        // error tambien: leer cuenta como uso
