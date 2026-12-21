local s = "añoß"

-- Antes: dos llamadas y aritmetica de contorno
local i = utf8.offset(s, 2)
local j = utf8.offset(s, 3) - 1
print(s:sub(i, j))                 --> ñ

-- En Lua 5.5: una sola llamada
local ini, fin = utf8.offset(s, 2)
print(s:sub(ini, fin))             --> ñ
