// no compila: la constante no puede escapar del ambito que la posee
func mal() async -> () async -> Int {
    async let n = calcular()
    return { await n }
}
