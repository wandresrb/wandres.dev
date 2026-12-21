local t = {}
t[true]      = "booleano"
t[42]        = "entero"
t["texto"]   = "cadena"
t[print]     = "funcion"
t[{}]        = "tabla anonima e inalcanzable"

t[nil] = 1        --> error: table index is nil
t[0/0] = 1        --> error: table index is NaN
