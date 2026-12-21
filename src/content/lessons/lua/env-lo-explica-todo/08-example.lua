local function aislada (_ENV)          -- parametro llamado _ENV
  return saludo .. " " .. nombre       -- se leen del parametro, no del global
end

print(aislada({ saludo = "hola", nombre = "mundo" }))  --> hola mundo
