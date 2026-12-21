local siguiente = coroutine.wrap(function()
  coroutine.yield(1)
  coroutine.yield(2)
  error("se acabo la suerte")
end)

print(siguiente())            --> 1
print(siguiente())            --> 2
print(pcall(siguiente))       --> false   n15-errores.lua:4: se acabo la suerte
