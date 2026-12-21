local guardadas = {}
for i = 1, 5 do
  local etiqueta = "vuelta " .. i
  guardadas[#guardadas + 1] = function() return etiqueta end
  if i == 2 then break end          -- salida por salto: cierra aqui
end

print(guardadas[1](), guardadas[2]())   --> vuelta 1   vuelta 2
