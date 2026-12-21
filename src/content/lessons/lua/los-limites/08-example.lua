local t = "casa casona descasar casa"
local n = select(2, t:gsub("%f[%w]casa%f[%W]", "X"))
print(n)                                 --> 2   (solo las palabras completas)
