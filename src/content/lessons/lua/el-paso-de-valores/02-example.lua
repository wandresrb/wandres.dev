local acumulador = coroutine.create(function(inicial)
  local total = inicial
  while true do
    local n = coroutine.yield(total)   -- cede total, recibe n
    total = total + n
  end
end)

print(coroutine.resume(acumulador, 10))  --> true  10
print(coroutine.resume(acumulador, 5))   --> true  15
print(coroutine.resume(acumulador, 3))   --> true  18
