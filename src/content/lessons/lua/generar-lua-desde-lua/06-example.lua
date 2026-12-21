-- Despacho: una busqueda por iteracion
local ops = { suma = function(a, b) return a + b end }
local function aplicar(nombre, a, b) return ops[nombre](a, b) end

-- Closure: la decision se toma una vez, fuera del bucle
local function hacer(nombre) return ops[nombre] end

-- Generacion: no queda ni llamada ni tabla
local sumar = load("local a, b = ...; return a + b", "=op:suma", "t")()
