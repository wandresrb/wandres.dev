local function saludar(nombre, saludo, signo)
  saludo = saludo or "Hola"           -- idioma canonico de valor por defecto
  signo  = signo  or "!"
  return saludo .. ", " .. nombre .. signo
end

print(saludar("Ada"))                  --> Hola, Ada!
print(saludar("Ada", "Buenas"))        --> Buenas, Ada!
print(saludar("Ada", "Ey", "?", 1, 2)) --> Ey, Ada?   los extras se tiran

-- Cuidado: el idioma con or no distingue nil de false
local function activar(flag)
  if flag == nil then flag = true end  -- forma correcta si false es valido
  return flag
end

-- Y un caso clasico de error mudo: coma de mas, argumento desplazado
-- table.insert(t, 3, valor)  inserta EN LA POSICION 3
-- table.insert(t, valor)     inserta AL FINAL
