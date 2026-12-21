fun onBuscar() {
    cargando.value = true
    viewModelScope.launch {
        val r = repo.buscar(consulta.value)
        cargando.value = false          // instante A: cargando ya es falso
        resultados.value = r.items      // instante B: resultados aun vacios en A
        vacio.value = r.items.isEmpty() // instante C: vacio aun falso en A y B
    }
}
