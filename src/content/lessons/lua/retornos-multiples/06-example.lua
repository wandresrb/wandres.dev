-- 1. Valor y error, sin excepciones ni tipos suma
local f, err = io.open("/no/existe")
if not f then return nil, err end

-- 2. Reenviar TODOS los resultados sin saber cuantos son
local function envolver(fn, ...)
  return fn(...)              -- devuelve exactamente lo que devuelva fn
end

-- 3. Contar resultados sin materializar una tabla
print(select("#", tres()))    --> 3
print(select("#", nada()))    --> 0

-- 4. Buscar y capturar en una sola llamada
local ini, fin = string.find("hola mundo", "mundo")
local dia, mes = ("31-12"):match("(%d+)-(%d+)")

-- 5. El bucle generico consume tres valores de una sola llamada
for clave, valor in pairs(t) do end   -- pairs devuelve iterador, estado y control

-- 6. El truco de gsub: parentesis para quedarse solo con el texto
local limpio = (("  hola  "):gsub("%s+", ""))
