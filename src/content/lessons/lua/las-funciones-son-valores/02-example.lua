-- La forma primitiva: una expresion que produce un valor
local doble = function(n) return n * 2 end

-- El azucar con nombre: identico a la linea de arriba
local function doble(n) return n * 2 end

-- Sin local, la asignacion va a una variable global
function triple(n) return n * 3 end
-- equivale a:  triple = function(n) return n * 3 end

-- Y como es un valor, se comporta como cualquier otro valor
local alias = doble
print(type(doble))        --> function
print(alias == doble)     --> true, es el mismo valor
print(alias(21))          --> 42

-- Dos evaluaciones de la misma sintaxis producen valores distintos
local a = function() end
local b = function() end
print(a == b)             --> false
