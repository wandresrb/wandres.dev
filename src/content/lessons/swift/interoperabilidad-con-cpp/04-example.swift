import CxxStdlib
import Motor

var v = std.vector<CInt>()
v.push_back(3)
v.push_back(5)

for x in v { print(x) }                 // se recorre como cualquier secuencia
let suma = v.reduce(0, +)               // y admite los algoritmos de Swift
let s = std.string("hola")
print(String(s).uppercased())
