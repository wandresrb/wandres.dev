// forma esencial de la declaracion en la biblioteca estandar
@JvmInline
public value class Result<out T> internal constructor(internal val value: Any?) {

    public val isSuccess: Boolean get() = value !is Failure

    internal class Failure(val exception: Throwable)
}
