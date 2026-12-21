// Un patron que se repite en toda la stdlib: precondicion explicita,
// mensaje util y evaluacion perezosa del mensaje mediante una lambda inline.
public inline fun require(value: Boolean, lazyMessage: () -> Any) {
    contract { returns() implies value }
    if (!value) throw IllegalArgumentException(lazyMessage().toString())
}
