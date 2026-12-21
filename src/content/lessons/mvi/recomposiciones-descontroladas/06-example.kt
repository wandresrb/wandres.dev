// El compilador no puede garantizar la estabilidad de una interfaz de solo lectura
data class MuroState(val posts: List<Post>)

// Alternativas: coleccion persistente o promesa explicita del autor
data class MuroOk(val posts: ImmutableList<Post>)

@Immutable
data class MuroPrometido(val posts: List<Post>)
