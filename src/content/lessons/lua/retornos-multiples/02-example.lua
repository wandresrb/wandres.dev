local function dividir(a, b)
  if b == 0 then return nil, "division por cero" end
  return a // b, a % b
end

local coc, resto = dividir(17, 5)      --> 3   2
local solo      = dividir(17, 5)       --> 3        el resto se descarta
local c, r, x   = dividir(17, 5)       --> 3   2   nil

-- Cero valores tambien es una lista valida
local function nada() return end
local v = nada()                        --> nil

-- Y el idioma canonico de errores del lenguaje entero
local ok, err = dividir(1, 0)
if not ok then print(err) end
