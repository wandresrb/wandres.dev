// Antes: un formateador por iteracion, mas la caja del closure que escapa
for f in fechas { etiquetas.append(DateFormatter().string(from: f)) }

// Despues: una sola construccion y capacidad reservada
let fmt = DateFormatter()
etiquetas.reserveCapacity(fechas.count)
for f in fechas { etiquetas.append(fmt.string(from: f)) }
