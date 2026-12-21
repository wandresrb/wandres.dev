local vec = {}   -- estilo de datos planos: sin clase, sin self, sin metatabla

function vec.nuevo(x, y)  return { x = x, y = y } end
function vec.sumar(a, b)  return { x = a.x + b.x, y = a.y + b.y } end
function vec.norma(a)     return math.sqrt(a.x * a.x + a.y * a.y) end

return vec
