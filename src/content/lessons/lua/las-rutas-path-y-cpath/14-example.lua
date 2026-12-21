local ruta, intentos = package.searchpath("app.red.cliente", package.path)
if ruta then
  print("encontrado en " .. ruta)
else
  print(intentos)
end
