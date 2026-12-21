private var vigilancia: Task<Void, Never>?
func empezar() { vigilancia = Task { for await p in flujo { aplicar(p) } } }
func parar()   { vigilancia?.cancel(); vigilancia = nil }
