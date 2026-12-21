import androidx.lifecycle.ViewModel
import org.orbitmvi.orbit.ContainerHost
import org.orbitmvi.orbit.syntax.simple.intent
import org.orbitmvi.orbit.syntax.simple.postSideEffect
import org.orbitmvi.orbit.syntax.simple.reduce
import org.orbitmvi.orbit.viewmodel.container

data class ContadorState(val total: Int = 0)

sealed interface ContadorSideEffect {
    data class Toast(val texto: String) : ContadorSideEffect
}

class ContadorViewModel : ContainerHost<ContadorState, ContadorSideEffect>, ViewModel() {

    override val container = container<ContadorState, ContadorSideEffect>(ContadorState())

    fun sumar(valor: Int) = intent {
        postSideEffect(ContadorSideEffect.Toast("Sumando $valor"))
        reduce { state.copy(total = state.total + valor) }
    }
}
