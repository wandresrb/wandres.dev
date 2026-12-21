local print = print                 -- capturado ANTES de cambiar el entorno
do
  local _ENV = { x = 10 }           -- desde aqui, otro universo
  print(x)                          --> 10   ('print' es una local, sobrevive)
  y = 20                            -- crea _ENV.y, no toca el entorno global
  print(math)                       --> nil  ('math' no esta en la tabla nueva)
end
print(y)                            --> nil  (fuera del bloque, el mundo de antes)
