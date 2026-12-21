var StringBuilder.ultimaLetra: Char
    get() = this[length - 1]
    set(valor) { this.setCharAt(length - 1, valor) }
