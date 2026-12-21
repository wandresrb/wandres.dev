private fun ayudaInterna() = 42

// Error: la copia acabaria en modulos donde ayudaInterna no es visible
inline fun expuesta(): Int = ayudaInterna()

@PublishedApi
internal fun ayudaPublicada() = 42

inline fun correcta(): Int = ayudaPublicada()   // valido y con contrato explicito
