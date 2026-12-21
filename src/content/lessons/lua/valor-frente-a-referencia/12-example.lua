local function fabricar(n)
  return function() return n end
end

print(fabricar(1) == fabricar(1))   -- false: upvalues distintos
print(print == print)               -- true: es el mismo objeto funcion
