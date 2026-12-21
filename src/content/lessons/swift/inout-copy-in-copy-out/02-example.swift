func duplicar(_ n: inout Int) { n *= 2 }

var x = 21
duplicar(&x)        // el ampersand advierte al lector: esto se va a escribir
print(x)            // 42
