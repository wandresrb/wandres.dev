var a = [1, 2, 3]
var b = a        // refcount 2, cero trabajo
b[0] = 99        // aquí se paga: duplicar y luego mutar
// a == [1, 2, 3], b == [99, 2, 3]
b[1] = 88        // ya no paga nada: b es dueño exclusivo de su búfer
