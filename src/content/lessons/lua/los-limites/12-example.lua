-- caro: reconstruye la clave en cada vuelta y recorre todo al fallar
for linea in texto:gmatch("[^\n]+") do
  local k = linea:match("^%s*(%a+)%s*=")
end

-- barato: descarta pronto con una comprobacion literal
for linea in texto:gmatch("[^\n]+") do
  if linea:find("=", 1, true) then
    local p1, p2 = linea:match("^%s*()%a+()")   -- posiciones, sin subcadenas
  end
end
