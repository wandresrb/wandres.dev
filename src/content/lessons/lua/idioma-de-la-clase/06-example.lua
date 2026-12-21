setmetatable(Cuenta, { __call = function(clase, ...) return clase.nueva(...) end })

local c = Cuenta("Ada", 500)   -- ahora la clase es invocable
