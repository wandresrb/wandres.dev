print(("2026-08-04"):gsub("(%d+)-(%d+)-(%d+)", "%3/%2/%1"))
--> 04/08/2026     1

local vars = { nombre = "Ada", ano = "1815" }
print(("Hola $nombre, naciste en $ano"):gsub("%$(%w+)", vars))
--> Hola Ada, naciste en 1815     2

print(("suma 2 y 40"):gsub("%d+", function(n) return tonumber(n) * 2 end))
--> suma 4 y 80     2

local texto, cuantas = ("a.b.c"):gsub("%.", "-")
print(texto, cuantas)             --> a-b-c   2
