leer("a.txt", function(err, a)
  if err then return avisar(err) end
  leer("b.txt", function(err, b)
    if err then return avisar(err) end
    escribir("c.txt", a .. b, function(err)
      if err then return avisar(err) end
      avisar("listo")
    end)
  end)
end)
