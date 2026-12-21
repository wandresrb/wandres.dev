local caros = filtrar(function(_, v) return v.precio > 100 end, pairs(inventario))
for k, v in transformar(function(_, v) return v.precio end, caros) do
  print(k, v)
end
