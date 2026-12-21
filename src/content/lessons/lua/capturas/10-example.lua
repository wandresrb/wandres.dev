-- el delimitador de cierre debe ser el mismo que el de apertura
local s = [[dijo 'hola' y luego "adios"]]
for comilla, texto in s:gmatch("(['\"])(.-)%1") do
  print(comilla, texto)            --> '  hola   /   "  adios
end

-- palabras duplicadas consecutivas
print(("el el gato"):match("(%a+)%s+%1"))     --> el

-- delimitadores largos al estilo de las cadenas largas de Lua
print(("[==[cuerpo]==]"):match("%[(=*)%[(.-)%]%1%]"))  --> ==   cuerpo
