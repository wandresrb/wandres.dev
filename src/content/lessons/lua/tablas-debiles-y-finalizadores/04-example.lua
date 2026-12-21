local cache = setmetatable({}, { __mode = "v" })

local function cargar_textura(ruta)
  local t = cache[ruta]
  if t then return t end
  t = descomprimir_desde_disco(ruta)     -- caro
  cache[ruta] = t
  return t
end
-- Si nadie guarda la textura, el recolector la libera y la entrada se va.
