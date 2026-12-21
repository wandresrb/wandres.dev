-- Un objeto estricto: leer un campo inexistente es un fallo, no un nil
local estricto = setmetatable({}, {
  __index = function(_, clave)
    error("campo desconocido: " .. tostring(clave), 2)
  end,
})
