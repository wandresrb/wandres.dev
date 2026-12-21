local function traza(etiqueta, ...)
  print(etiqueta, ...)          -- ULTIMA: se expande a todos
  local a, b = ...              -- toma los dos primeros, rellena con nil
  local t = { ... }             -- constructor: se expande al final
  return ...                    -- reenvia todos, sin saber cuantos son
end

traza("log", 10, 20, 30)        --> log  10  20  30

-- Reenvio exacto a otra funcion: el idioma mas util del lenguaje
local function envolver(fn)
  return function(...)
    return fn(...)              -- ni pierde ni anade resultados
  end
end

-- Los varargs son POSICIONALES, no una tabla: no se puede indexar
-- print(...[1])   <- no existe tal cosa
