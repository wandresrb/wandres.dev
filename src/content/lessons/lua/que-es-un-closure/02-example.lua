local function hacer_saludador(saludo)
  return function(nombre)
    return saludo .. ", " .. nombre
  end
end

local hola  = hacer_saludador("Hola")
local adios = hacer_saludador("Adios")

print(hola("Ada"))     --> Hola, Ada
print(adios("Ada"))    --> Adios, Ada
