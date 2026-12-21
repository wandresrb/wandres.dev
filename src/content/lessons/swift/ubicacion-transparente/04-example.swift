let a = try Termostato.resolve(id: identidad, using: sistema)
let b = try Termostato.resolve(id: identidad, using: sistema)
a == b            // true: misma identidad logica
var vistos: Set<Termostato> = [a]
vistos.insert(b)  // no crece: el hash sale del id
