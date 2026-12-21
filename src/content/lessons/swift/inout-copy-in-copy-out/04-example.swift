let fijo = 3
// duplicar(&fijo)   // ERROR: cannot pass immutable value as inout argument
// duplicar(&7)      // ERROR: cannot pass immutable value: literals are not mutable

var pareja = (a: 1, b: 2)
duplicar(&pareja.a)   // válido: una propiedad mutable es un destino legítimo
