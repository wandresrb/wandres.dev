class Cuenta(val titular: String, saldoInicial: Long) {

    var saldo: Long = saldoInicial
        private set

    init {
        require(titular.isNotBlank()) { "el titular no puede estar vacio" }
        require(saldoInicial >= 0) { "el saldo inicial no puede ser negativo" }
    }
}
