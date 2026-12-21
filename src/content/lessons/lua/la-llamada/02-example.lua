local function reasignar(t)
  t = { 99 }          -- solo cambia la COPIA local de la referencia
end

local function mutar(t)
  t[1] = 99           -- sigue la referencia y modifica el objeto compartido
end

local datos = { 1 }
reasignar(datos)  print(datos[1])   --> 1    nada cambio fuera
mutar(datos)      print(datos[1])   --> 99   el objeto era el mismo

-- Vaciar una tabla desde dentro exige tocar el objeto, no la variable
local function vaciar(t)
  for k in pairs(t) do t[k] = nil end
end

-- Las cadenas son inmutables: no hay mutacion posible, solo cadenas nuevas
local function gritar(s)
  s = s:upper()       -- crea otra cadena y la guarda en el parametro
  return s
end
