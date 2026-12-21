let v = base.lazy.filter { $0.esValido }
_ = v.startIndex   // recorre hasta el primero que cumple: NO es constante
_ = v.count        // llama al predicado n veces
