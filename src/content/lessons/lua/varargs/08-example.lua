-- Antes de 5.5: el idioma indirecto de siempre
local function registrar(nivel, ...)
  local extras = table.pack(...)
  for i = 1, extras.n do io.write(tostring(extras[i]), " ") end
end

-- En 5.5: la tabla de varargs se declara y se nombra en la firma
local function registrar(nivel, ...extras)
  for i = 1, extras.n do io.write(tostring(extras[i]), " ") end
end

-- La tabla es un valor normal: se guarda, se pasa y se devuelve
local function memorizar(...args)
  return function() return table.unpack(args, 1, args.n) end
end

-- Y conserva los nil intermedios con su conteo correcto
local function contar(...args) return args.n end
print(contar("a", nil, "c"))    --> 3
