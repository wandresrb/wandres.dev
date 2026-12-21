-- string.format("%d", 3.5)   --> error: number has no integer representation
print(string.format("%d", 3.0))        --> 3
print(string.format("%.0f", 3.5))      --> 4

local punto = setmetatable({x = 1, y = 2},
  {__tostring = function(p) return "(" .. p.x .. ", " .. p.y .. ")" end})
print(string.format("punto: %s", punto))   --> punto: (1, 2)
