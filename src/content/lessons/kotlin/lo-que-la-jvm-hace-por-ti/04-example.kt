// Cuerpo largo: no cabe en el presupuesto y bloquea a sus llamadas internas
fun procesarTodo(p: Peticion): Respuesta { /* doscientas lineas */ }

// Cuerpo corto: cabe, se inserta y deja ver el interior de las tres llamadas
fun procesarMejor(p: Peticion): Respuesta {
    val v = validar(p)
    val r = calcular(v)
    return formatear(r)
}
