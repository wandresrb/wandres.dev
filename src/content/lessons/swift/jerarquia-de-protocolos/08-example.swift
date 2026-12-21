let s = "café"
let i = s.index(s.startIndex, offsetBy: 3)
print(s[i])                 // é

var it = s.startIndex
while it != s.endIndex {
    print(s[it])
    it = s.index(after: it)   // avanzar es una operacion de la coleccion
}
