let precompuesta = "é"          // un escalar, U+00E9
let compuesta = "e\u{0301}"     // e mas tilde combinante

print(precompuesta.count)               // 1
print(compuesta.count)                  // 1
print(compuesta.unicodeScalars.count)   // 2
print(compuesta.utf8.count)             // 3

let familia = "👨‍👩‍👧‍👦"
print(familia.count)                    // 1
print(familia.unicodeScalars.count)     // 7
print(familia.utf8.count)               // 25
