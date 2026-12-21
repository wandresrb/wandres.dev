fun buscar(id: Id): String {
    cache[id]?.let { return it }     // abandona buscar, no solo el let
    return calcular(id)
}
