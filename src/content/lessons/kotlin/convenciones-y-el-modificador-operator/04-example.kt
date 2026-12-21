class Dinero(val centimos: Long) {
    operator fun plus(otro: Dinero) = Dinero(centimos + otro.centimos)
    operator fun times(veces: Int) = Dinero(centimos * veces)
}
