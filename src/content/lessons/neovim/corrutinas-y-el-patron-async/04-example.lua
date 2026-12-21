local co = coroutine.create(function(a)
  print("empiezo con", a)
  local b = coroutine.yield(a + 1)   -- entrega a+1 y se suspende aquí
  print("me reanudaron con", b)
  return a + b
end)

print(coroutine.resume(co, 10))    -- empiezo con 10       → true  11
print(coroutine.resume(co, 32))    -- me reanudaron con 32 → true  42
print(coroutine.status(co))        -- dead
