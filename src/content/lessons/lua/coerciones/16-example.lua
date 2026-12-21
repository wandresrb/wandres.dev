print(tostring(42))          --> 42
print(tostring(42.0))        --> 42.0
print(tostring(true))        --> true
print(tostring(nil))         --> nil

local p = setmetatable({}, { __tostring = function() return "punto" end })
print(tostring(p))           --> punto
