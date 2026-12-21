import kotlin.contracts.ExperimentalContracts
import kotlin.contracts.contract

@OptIn(ExperimentalContracts::class)
fun Pedido?.esFacturable(): Boolean {
    contract { returns(true) implies (this@esFacturable != null) }
    return this != null && total > 0
}

fun facturar(p: Pedido?) {
    if (p.esFacturable()) emitir(p.total)   // p es Pedido dentro del if
}
