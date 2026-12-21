// Lo que escribias
data class Punto(val x: Int, val y: Int? = null) {
    fun desplazado(d: Int) = Punto(x + d, y)
}

// Lo que el procesador veia, aproximadamente
// public final class Punto {
//   public final int getX();
//   @Nullable public final Integer getY();
//   @NotNull public final Punto desplazado(int d);
//   @NotNull public final Punto copy$default(...);
// }
// No hay propiedades, no hay valores por defecto,
// y la nulabilidad es una anotacion que hay que descifrar.
