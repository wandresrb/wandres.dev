local Cola = {}

function Cola.nueva() return { primero = 1, ultimo = 0 } end

function Cola.encolar(q, v)
  q.ultimo = q.ultimo + 1
  q[q.ultimo] = v
end

function Cola.desencolar(q)
  if q.primero > q.ultimo then return nil end
  local v = q[q.primero]
  q[q.primero] = nil          -- libera la referencia para el recolector
  q.primero = q.primero + 1
  return v
end
