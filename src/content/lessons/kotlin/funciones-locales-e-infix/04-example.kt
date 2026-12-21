fun contarPares(nums: List<Int>): Int {
    var total = 0                 // capturada y mutada: se envuelve en un objeto
    fun visitar(n: Int) {
        if (n % 2 == 0) total++   // en el bytecode: total.element++
    }
    nums.forEach(::visitar)
    return total
}
