local opaco = setmetatable({}, {__metatable = "acceso denegado"})

print(getmetatable(opaco))      --> acceso denegado
setmetatable(opaco, {})         --> error: cannot change a protected metatable
