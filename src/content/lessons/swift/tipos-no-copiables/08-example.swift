// Solo acepta tipos copiables: la restriccion implicita sigue ahi
func guardar<T>(_ valor: T) { }

// Acepta ambos mundos: copiables y no copiables
func consumir<T: ~Copyable>(_ valor: consuming T) { }
