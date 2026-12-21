-- 1. Preasignar: Lua 5.5 expone table.create(tam_secuencia [, tam_resto])
local t = table.create(1000000)
for i = 1, 1000000 do t[i] = i * i end     -- cero rehashes

-- 2. Reutilizar en lugar de recrear dentro del bucle caliente
local buf = table.create(64)
for _, linea in ipairs(entrada) do
  for i = #buf, 1, -1 do buf[i] = nil end  -- vaciar sin soltar el vector
  procesar(linea, buf)
end

-- 3. El constructor tambien preasigna: el compilador emite el tamano
local punto = { x = 0, y = 0, z = 0 }      -- dispersion de tamano 4, sin rehash
