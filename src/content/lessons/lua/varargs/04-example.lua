local function inspeccionar(...)
  print(select("#", ...))       -- CUANTOS hay, contando los nil
  print(select(2, ...))         -- desde el segundo hasta el final
  print((select(2, ...)))       -- solo el segundo: parentesis que truncan
  print(select(-1, ...))        -- indices negativos: el ultimo
end

-- Recorrer sin materializar nada
local function sumar(...)
  local total = 0
  for i = 1, select("#", ...) do total = total + select(i, ...) end
  return total
end

-- Materializar: pack deja las posiciones 1 hasta n y el conteo en el campo n
local function guardar(...) return table.pack(...) end

-- unpack devuelve a la pila, con limites explicitos
local args = { 10, 20, 30 }
print(table.unpack(args))        --> 10  20  30
print(table.unpack(args, 1, 2))  --> 10  20
