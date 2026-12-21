local a = setmetatable({1, 2, 3}, {
  __len = function() return 100 end,
  __eq  = function() return true end,
})
local b = setmetatable({}, getmetatable(a))

print(#a, rawlen(a))            --> 100  3
print(a == b, rawequal(a, b))   --> true false
