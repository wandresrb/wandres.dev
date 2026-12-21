let fija = Pila()
// fija.mete(1)   // ERROR: cannot use mutating member on immutable value: 'fija' is a 'let' constant

var suelta = Pila()
suelta.mete(1)    // OK
