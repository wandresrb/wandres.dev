@OptIn(ExperimentalContracts::class)
fun estaAusente(t: String?): Boolean {
    contract {
        returns(true) implies (t == null)
        returns(false) implies (t != null)
    }
    return t == null
}
