-- En lugar de comparar buffers completos una y otra vez
local function resumen(s)
  -- huella barata a partir de longitud y extremos; para uso interno,
  -- no criptografico
  return string.format("%d:%s:%s", #s, s:sub(1, 8), s:sub(-8))
end

local firma = resumen(contenido)     -- corta: internada
if firma == firma_anterior then      -- comparacion de punteros
  print("sin cambios probables")
end
