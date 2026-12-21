local trozos = { "local a, b = ...\n", "return a * b\n" }
local i = 0
local f = load(function()
  i = i + 1
  return trozos[i]                 -- nil al agotarse termina la lectura
end, "=producto", "t")

print(f(6, 7))                     --> 42
