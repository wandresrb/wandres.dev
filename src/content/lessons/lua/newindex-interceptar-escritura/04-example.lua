local function solo_lectura(datos)
  return setmetatable({}, {
    __index = datos,
    __newindex = function(_, k)
      error("intento de escribir en una tabla inmutable: " .. tostring(k), 2)
    end,
    __len = function() return #datos end,
    __metatable = false,          -- sella la metatabla: nadie la reemplaza
  })
end

local CONFIG = solo_lectura {host = "localhost", puerto = 8080}
print(CONFIG.puerto)              --> 8080
CONFIG.puerto = 9090              --> error: intento de escribir ... 'puerto'
