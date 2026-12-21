local co = coroutine.create(function(a, b)
  print("arranco con", a, b)
  local recibido = coroutine.yield(a + b)   -- me detengo aqui
  print("me reanudaron con", recibido)
  return "final"
end)

print(coroutine.resume(co, 1, 2))     --> true   3
print(coroutine.resume(co, "hola"))   --> true   final
