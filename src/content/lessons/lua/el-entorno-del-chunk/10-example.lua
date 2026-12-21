local campos = { tema = true, numeros = true, tab = true, plugins = true }
local vocabulario = { rojo = "#f38ba8", azul = "#89b4fa", ipairs = ipairs }
local datos = {}

local entorno = setmetatable({}, {
  __index = function(_, k)
    local v = vocabulario[k]
    if v == nil then error("nombre no disponible aqui: " .. k, 2) end
    return v
  end,
  __newindex = function(_, k, v)
    if not campos[k] then error("campo de configuracion desconocido: " .. k, 2) end
    rawset(datos, k, v)
  end,
})
