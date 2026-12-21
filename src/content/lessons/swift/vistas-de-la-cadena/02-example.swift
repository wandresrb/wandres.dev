let s = "Ñu🚀"

print(Array(s))                      // ["Ñ", "u", "🚀"]
print(Array(s.unicodeScalars))       // ["Ñ", "u", "🚀"] como escalares
print(Array(s.utf8))                 // [195, 145, 117, 240, 159, 154, 128]
print(Array(s.utf16))                // [209, 117, 55357, 56960]

print(s.count, s.unicodeScalars.count, s.utf8.count, s.utf16.count)
// 3 3 7 4
