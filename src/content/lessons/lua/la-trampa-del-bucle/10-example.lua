-- Idioma antiguo que deja de compilar en Lua 5.5
for i = 1, 10 do
  if i % 2 == 0 then i = i + 1 end   -- error: i es de solo lectura
  print(i)
end

-- Reescritura correcta con una local propia
for i = 1, 10 do
  local v = i
  if v % 2 == 0 then v = v + 1 end
  print(v)
end
