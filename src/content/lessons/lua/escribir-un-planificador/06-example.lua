function M.correr()
  while true do
    local pendientes = listas
    listas = {}
    for i = 1, #pendientes do paso(pendientes[i]) end

    if #listas == 0 then
      if #dormidas == 0 then return end
      local minimo = math.huge
      for i = 1, #dormidas do
        if dormidas[i].plazo < minimo then minimo = dormidas[i].plazo end
      end
      local espera = minimo - reloj()
      if espera > 0 then bloquear(espera) end
    end

    local ahora, quedan = reloj(), {}
    for i = 1, #dormidas do
      local d = dormidas[i]
      if d.plazo <= ahora then encolar(d.co) else quedan[#quedan + 1] = d end
    end
    dormidas = quedan
  end
end
