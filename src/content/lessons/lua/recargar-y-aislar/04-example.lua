local function recargar_en_sitio(nombre)
  local viejo = package.loaded[nombre]
  package.loaded[nombre] = nil
  local nuevo = require(nombre)
  if type(viejo) ~= "table" or type(nuevo) ~= "table" then
    return nuevo
  end
  for k in pairs(viejo) do viejo[k] = nil end
  for k, v in pairs(nuevo) do viejo[k] = v end
  package.loaded[nombre] = viejo
  return viejo
end
