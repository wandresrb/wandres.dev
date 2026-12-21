// Con contenedor artesanal, esto puede intercalarse de formas no evidentes
fun aplicarCupon(codigo: String) = viewModelScope.launch {
    reducir { it.copy(validando = true) }
    val descuento = repo.validar(codigo)      // otro intent puede reducir aqui
    reducir { it.copy(validando = false, descuento = descuento) }
}
