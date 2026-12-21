-- Esto NO compila como esperarias
local factorial = function(n)
  if n <= 1 then return 1 end
  return n * factorial(n - 1)   -- factorial aqui es la GLOBAL, aun nil
end

-- La forma con nombre declara primero y asigna despues
local function factorial(n)
  if n <= 1 then return 1 end
  return n * factorial(n - 1)   -- ahora si: la local ya existe
end

-- Equivalencia exacta de la forma con nombre
local factorial
factorial = function(n)
  if n <= 1 then return 1 end
  return n * factorial(n - 1)
end

-- Para recursion mutua hay que declarar las dos antes
local par, impar
function par(n)   if n == 0 then return true  else return impar(n - 1) end end
function impar(n) if n == 0 then return false else return par(n - 1)   end end
