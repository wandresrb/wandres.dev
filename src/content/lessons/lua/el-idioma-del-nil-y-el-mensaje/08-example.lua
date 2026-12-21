-- De fallo devuelto a fallo lanzado
local f = assert(io.open(ruta, "r"))

-- De fallo lanzado a fallo devuelto
local function intentar(fn, ...)
  local ok, resultado = pcall(fn, ...)
  if ok then return resultado end
  return nil, resultado
end
