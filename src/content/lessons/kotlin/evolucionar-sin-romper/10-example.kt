// El objeto de opciones absorbe el crecimiento futuro sin tocar conectar
public class Opciones private constructor(
    public val tiempoLimite: Int,
    public val reintentos: Int,
) {
    public companion object {
        public val PorDefecto: Opciones = Opciones(30, 0)
    }

    public fun conTiempoLimite(valor: Int): Opciones = Opciones(valor, reintentos)
    public fun conReintentos(valor: Int): Opciones = Opciones(tiempoLimite, valor)
}
