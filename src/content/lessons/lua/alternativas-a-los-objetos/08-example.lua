local function celda(valor)
  return function(mensaje, arg)
    if     mensaje == "leer"     then return valor
    elseif mensaje == "escribir" then valor = arg ; return valor
    else   error("mensaje desconocido: " .. tostring(mensaje)) end
  end
end

local c = celda(10)
c("escribir", 42)
print(c("leer"))   --> 42
