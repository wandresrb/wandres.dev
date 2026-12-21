let c: Character = "7"
print(c.isNumber, c.wholeNumberValue ?? -1)     // true 7

let letra: Character = "Ñ"
print(letra.isLetter, letra.isUppercase)        // true true

// Un Character puede contener varios escalares; un escalar es indivisible
print(letra.unicodeScalars.count)               // 1
print(Character("👍🏽").unicodeScalars.count)     // 2

// El literal de un solo elemento se infiere como String salvo anotacion
let comoCadena = "a"            // String
let comoCaracter: Character = "a"
