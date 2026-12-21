switch (fecha, hora) {
case let (f?, h?):  programar(fecha: f, hora: h)
case let (f?, nil): programarDiaCompleto(f)
case (nil, _):      pedirFecha()
}
