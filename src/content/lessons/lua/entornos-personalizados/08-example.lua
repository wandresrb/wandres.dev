local sandbox = setmetatable({}, { __index = _G })   -- lee de _G, escribe en si mismo
local f = load(codigo, "plugin", "t", sandbox)
