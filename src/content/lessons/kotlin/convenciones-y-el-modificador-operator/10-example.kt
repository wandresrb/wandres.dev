infix fun Vec2.proyectadoSobre(eje: Vec2): Vec2 = eje * ((this dot eje) / (eje dot eje))
infix fun Vec2.dot(otro: Vec2): Double = x * otro.x + y * otro.y
