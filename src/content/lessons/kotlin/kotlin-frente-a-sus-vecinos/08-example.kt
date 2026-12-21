// Cuatro firmas que dicen exactamente lo mismo sobre cuatro contenedores.
fun <A, B> List<A>.transformar(f: (A) -> B): List<B> = map(f)
fun <A, B> Sequence<A>.transformar(f: (A) -> B): Sequence<B> = map(f)
fun <A, B> Result<A>.transformar(f: (A) -> B): Result<B> = map(f)
fun <A, B> Deferred<A>.transformar(f: (A) -> B): Deferred<B> = TODO()
