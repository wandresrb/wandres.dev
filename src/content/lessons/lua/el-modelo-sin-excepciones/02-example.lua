local ok, resultado = pcall(function()
  error("se rompio algo")
end)

print(ok, resultado)   --> false    archivo.lua:2: se rompio algo

local ok2, a, b = pcall(function() return 10, 20 end)
print(ok2, a, b)       --> true     10    20
