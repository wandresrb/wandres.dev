local x = nil
print(type(x))        --> nil
print(x == nil)       --> true
print(nil == nil)     --> true

local function nada() return nil end
print(nada())         --> nil
