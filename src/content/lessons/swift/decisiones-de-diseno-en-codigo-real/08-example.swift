let s = "café"
// s[2]                      // no compila: el indice no es Int
let i = s.index(s.startIndex, offsetBy: 2)
print(s[i])                  // "f"
print(s.count)               // 4, aunque en UTF-8 ocupa 5 bytes
