import java.lang.reflect.ParameterizedType

abstract class TokenDeTipo<T> {
    val tipo = (javaClass.genericSuperclass as ParameterizedType).actualTypeArguments[0]
}

val token = object : TokenDeTipo<List<String>>() {}
println(token.tipo)   // java.util.List<java.lang.String>
