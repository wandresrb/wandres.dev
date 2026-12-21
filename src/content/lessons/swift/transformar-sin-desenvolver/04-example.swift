let apodo: String? = leerApodo()

// abriendo: una rama que no decide nada
var inicial1: Character?
if let apodo { inicial1 = apodo.first } else { inicial1 = nil }

// dentro: la ausencia se propaga sola
let inicial2 = apodo.map { $0.uppercased() }?.first
