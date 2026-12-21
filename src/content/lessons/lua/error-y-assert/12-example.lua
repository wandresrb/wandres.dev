-- Construye una cadena nueva en CADA iteracion, aunque nunca falle
for i = 1, 1e6 do
  assert(tabla[i], "falta el elemento " .. i .. " en la tabla")
end

-- No construye nada mientras todo va bien
for i = 1, 1e6 do
  if not tabla[i] then error("falta el elemento " .. i .. " en la tabla", 2) end
end
