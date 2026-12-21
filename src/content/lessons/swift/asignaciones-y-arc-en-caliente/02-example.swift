// Una asignacion por iteracion: el array crece sin capacidad reservada
var r: [Int] = []
for x in datos { r.append(x * 2) }

// Cero asignaciones tras la primera: capacidad conocida de antemano
var r2: [Int] = []
r2.reserveCapacity(datos.count)
for x in datos { r2.append(x * 2) }

// Cada elemento puede ser una caja si el valor no cabe en el contenedor
let escena: [any Figura] = figurasGrandes
