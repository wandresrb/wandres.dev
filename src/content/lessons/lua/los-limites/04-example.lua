-- imposible: repetir el bloque de clave y valor dentro del patron
-- idiomatico: describir una pieza e iterar
local campos = {}
for k, v in ("a=1;b=2;c=3"):gmatch("(%w+)=(%w+)") do campos[k] = v end
