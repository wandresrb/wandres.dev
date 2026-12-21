// forma equivalente a la de la biblioteca estandar
@OptIn(ExperimentalContracts::class)
fun CharSequence?.isNullOrEmpty(): Boolean {
    contract { returns(false) implies (this@isNullOrEmpty != null) }
    return this == null || this.length == 0
}
