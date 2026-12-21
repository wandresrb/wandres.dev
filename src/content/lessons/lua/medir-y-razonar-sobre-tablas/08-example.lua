-- Antes: una tabla nueva por iteracion, un millon de veces.
local function normalizar(x, y)
  return { x = x / 10, y = y / 10 }
end

-- Despues: valores multiples, cero reservas.
local function normalizar(x, y)
  return x / 10, y / 10
end

-- O bien, cuando el resultado tiene que viajar como una unidad:
local function normalizar(x, y, destino)
  destino.x = x / 10
  destino.y = y / 10
  return destino
end
