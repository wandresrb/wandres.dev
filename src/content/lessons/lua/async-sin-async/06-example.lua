local function copiar_concatenado()
  local a = esperar(function(k) leer("a.txt", k) end)
  local b = esperar(function(k) leer("b.txt", k) end)
  esperar(function(k) escribir("c.txt", a .. b, k) end)
  return #a + #b
end

coroutine.wrap(function()
  local ok, r = pcall(copiar_concatenado)
  print(ok, r)
end)()
