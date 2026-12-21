-- Acumula en la VUELTA: no es de cola
local function suma(n)
  if n == 0 then return 0 end
  return n + suma(n - 1)
end

-- Acumula en el ARGUMENTO: si es de cola
local function suma(n, acc)
  acc = acc or 0
  if n == 0 then return acc end
  return suma(n - 1, acc + n)
end

-- Recursion mutua: tambien en espacio constante
local par, impar
function par(n)   if n == 0 then return true  end return impar(n - 1) end
function impar(n) if n == 0 then return false end return par(n - 1)   end
print(par(5000000))            --> false, sin desbordar nada
