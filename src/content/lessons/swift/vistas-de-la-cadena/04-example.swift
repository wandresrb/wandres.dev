let s = "aé🚀"
let i = s.utf8.index(s.utf8.startIndex, offsetBy: 2)

print(i.samePosition(in: s.unicodeScalars) != nil)   // true, frontera de escalar
print(i.samePosition(in: s) != nil)                  // true, frontera de grafema

let dentro = s.utf8.index(after: i)
print(dentro.samePosition(in: s) == nil)             // true, cae dentro de un escalar
