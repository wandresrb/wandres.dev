-- Idioma antiguo que deja de compilar en Lua 5.5
for k, v in pairs(t) do
  if type(k) == "string" then k = k:lower() end   -- error: k es de solo lectura
  print(k, v)
end

-- Reescritura correcta con una local propia
for k, v in pairs(t) do
  local clave = k
  if type(clave) == "string" then clave = clave:lower() end
  print(clave, v)
end
