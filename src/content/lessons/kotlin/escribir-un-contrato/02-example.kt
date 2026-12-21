import kotlin.contracts.ExperimentalContracts
import kotlin.contracts.InvocationKind
import kotlin.contracts.contract

@OptIn(ExperimentalContracts::class)
fun esIdentificadorValido(t: String?): Boolean {
    contract { returns(true) implies (t != null) }
    return t != null && t.isNotEmpty() && t.all { it.isLetterOrDigit() }
}
