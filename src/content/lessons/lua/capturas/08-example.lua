local fecha = "registro 2026-08-04 fin"
local todo, ano, mes, dia = fecha:match("((%d%d%d%d)-(%d%d)-(%d%d))")
print(todo, ano, mes, dia)        --> 2026-08-04   2026   08   04

-- mezcla de posicion y texto
local p1, clave, p2, valor = ("ancho=120"):match("()(%w+)=()(%d+)")
print(p1, clave, p2, valor)       --> 1   ancho   7   120
