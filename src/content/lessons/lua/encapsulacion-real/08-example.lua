local privado = setmetatable({}, { __mode = "k" })   -- claves débiles

local Buffer = {}
Buffer.__index = Buffer

function Buffer.nuevo()
  local obj = setmetatable({}, Buffer)
  privado[obj] = { piezas = {}, longitud = 0 }
  return obj
end

function Buffer:longitud() return privado[self].longitud end
