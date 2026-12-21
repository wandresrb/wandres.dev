// cuadratico: para cada id, un recorrido completo del array
let encontrados = ids.filter { id in usuarios.contains { $0.id == id } }

// lineal: una sola construccion de indice y busquedas constantes
let conjunto = Set(usuarios.map(\.id))
let rapido = ids.filter { conjunto.contains($0) }
