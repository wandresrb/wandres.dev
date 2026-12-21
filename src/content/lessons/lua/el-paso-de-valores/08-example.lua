local function consumir(co, ...)
  local vivos = { coroutine.resume(co, ...) }
  while vivos[1] and coroutine.status(co) ~= "dead" do
    procesar(table.unpack(vivos, 2))
    vivos = { coroutine.resume(co) }
  end
  return table.unpack(vivos, 2)     -- lo que devolvio la funcion, si termino bien
end
