fun incrementarDosVeces() {
    intent { reduce { state.copy(total = state.total + 1) } }
    intent { reduce { state.copy(total = state.total + 1) } }
    // Garantizado: el total sube en 2, nunca en 1
}
