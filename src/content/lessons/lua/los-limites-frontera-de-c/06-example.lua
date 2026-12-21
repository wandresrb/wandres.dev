-- Prohibido: el reemplazo lo invoca gsub, que es C
local salida = texto:gsub("@(%w+)", function(nombre)
  return esperar(function(k) buscar_usuario(nombre, k) end)
end)

-- Correcto: dos pasadas, con la espera entre ambas
local nombres = {}
for nombre in texto:gmatch("@(%w+)") do nombres[nombre] = true end
for nombre in pairs(nombres) do
  nombres[nombre] = esperar(function(k) buscar_usuario(nombre, k) end)
end
local salida = texto:gsub("@(%w+)", nombres)
