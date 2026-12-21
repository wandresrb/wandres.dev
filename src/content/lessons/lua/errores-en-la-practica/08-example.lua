-- Lua 5.4: la variable de cierre se libera salga como salga el bloque
local function procesar(ruta)
  local f <close> = assert(io.open(ruta, "r"))
  return analizar(f:read("a"))     -- si analizar lanza, f se cierra igual
end

-- Compatible con versiones anteriores: capturar, limpiar, relanzar
local function procesarCompat(ruta)
  local f = assert(io.open(ruta, "r"))
  local ok, res = pcall(analizar, f:read("a"))
  f:close()
  if not ok then error(res, 0) end
  return res
end
