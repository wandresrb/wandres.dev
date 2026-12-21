data class Vec2(val x: Double, val y: Double)

operator fun Vec2.plus(otro: Vec2) = Vec2(x + otro.x, y + otro.y)
operator fun Vec2.times(k: Double) = Vec2(x * k, y * k)
operator fun Double.times(v: Vec2) = v * this   // la otra mano, explícita

// lo que escribes
val destino = posicion + velocidad * dt
// lo que el compilador entiende
val destinoBis = posicion.plus(velocidad.times(dt))
