// La firma que motivo el tipo: reanudar con valor o con lanzamiento
public interface Continuation<in T> {
    public fun resumeWith(result: Result<T>)
}
