local co = coroutine.create(function()
  local f <close> = io.open("datos.txt", "r")
  for linea in f:lines() do coroutine.yield(linea) end
end)

coroutine.resume(co)                    -- leo una linea
print(coroutine.close(co))              --> true   cierra el fichero y mata la corrutina
print(coroutine.status(co))             --> dead
