// La marca se infiere sola cuando la captura ya es segura
let limite = 10                       // Int es Sendable
programar { procesar(hasta: limite) } // sin anotar nada: compila

// Y se puede transferir por region lo que el tipo no promete
func encolar(_ informe: sending Informe) { ... }
