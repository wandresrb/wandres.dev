local function require_privado(cache, entorno)
  return function(nombre)
    local v = cache[nombre]
    if v ~= nil then return v end
    local ruta = assert(package.searchpath(nombre, package.path))
    local chunk = assert(loadfile(ruta, "t", entorno))
    v = chunk(nombre, ruta)
    if v == nil then v = true end
    cache[nombre] = v
    return v
  end
end
