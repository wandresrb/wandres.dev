local resultados = table.pack(pcall(funcionDesconocida, a, b))
if not resultados[1] then
  return nil, resultados[2]
end
return table.unpack(resultados, 2, resultados.n)
