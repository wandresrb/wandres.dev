local s = "func(a, g(b, c), d)"
print(s:match("%b()"))            --> (a, g(b, c), d)

for clave, valor in ("x=1; y=22; z=333"):gmatch("(%w+)=(%w+)") do
  print(clave, valor)
end

-- Sin alternancia: lo que en una expresion regular seria una barra vertical
-- aqui se resuelve con dos intentos sucesivos, y suele leerse mejor
local fecha = s:match("%d%d%d%d%-%d%d%-%d%d") or s:match("%d%d/%d%d/%d%d%d%d")
