M.generar(function(nombre)
  for i = 1, 3 do
    print(nombre, i)
    M.dormir(0.1)
  end
end, "alfa")

M.generar(function(nombre)
  for i = 1, 5 do
    print(nombre, i)
    M.ceder()
  end
end, "beta")

M.correr()
