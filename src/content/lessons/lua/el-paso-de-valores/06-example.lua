-- Forma 1: creer que yield devuelve lo que cedió
local x = coroutine.yield(42)
-- x NO vale 42. x vale lo que traiga el proximo resume.

-- Forma 2: creer que los argumentos del resume llegan a los parametros
local co = coroutine.create(function(a)
  coroutine.yield()
  print(a)              -- imprime el argumento del PRIMER resume, no del segundo
end)
coroutine.resume(co, "uno")
coroutine.resume(co, "dos")   --> imprime  uno
