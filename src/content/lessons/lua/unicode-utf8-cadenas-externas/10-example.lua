local s = "programación"

print(utf8.len(s))                     --> 12 caracteres
print(#s)                              --> 13 bytes

-- El ultimo caracter, con inicio y fin en una sola llamada
local i, j = utf8.offset(s, -1)
print(s:sub(i, j))                     --> n

-- Recorrer sin crear objetos: solo indices
local ini, fin = utf8.offset(s, 3)
print(ini, fin, utf8.codepoint(s, ini))
