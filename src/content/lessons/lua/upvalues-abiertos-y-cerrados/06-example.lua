local closures = {}
do
  local x = 1            -- local de un bloque interno
  closures.leer    = function() return x end
  closures.escribir = function(v) x = v end
end                      -- aqui se cierra el upvalue x

print(closures.leer())   --> 1
closures.escribir(42)
print(closures.leer())   --> 42
