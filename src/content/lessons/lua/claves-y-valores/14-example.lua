local VACIO = setmetatable({}, { __tostring = function() return "VACIO" end })

local registro = { nombre = "ana", telefono = VACIO }
if registro.telefono == VACIO then print("declarado sin telefono") end
if registro.correo == nil    then print("campo nunca informado") end
