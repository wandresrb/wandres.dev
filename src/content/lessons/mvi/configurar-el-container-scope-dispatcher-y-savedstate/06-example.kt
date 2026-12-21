private fun observarHistorial() = intent {
    repeatOnSubscription {
        repo.historial()
            .collect { entradas -> reduce { state.copy(historial = entradas) } }
    }
}
