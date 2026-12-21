local interna = coroutine.create(function(padre)
  print("interna ve al padre como", coroutine.status(padre))   --> normal
  coroutine.yield()
end)

local externa = coroutine.create(function()
  local yo = coroutine.running()
  print("externa se ve a si misma como", coroutine.status(yo))  --> running
  coroutine.resume(interna, yo)
end)

coroutine.resume(externa)
print(coroutine.status(externa), coroutine.status(interna))     --> dead   suspended
