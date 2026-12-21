local cache = {}                 -- supongamos que el GC ya la marco negra
collectgarbage("step")           -- avanzamos el marcado un poco

for i = 1, 1000 do
  cache[i] = { id = i }          -- la primera escritura activa la barrera
end                              -- y devuelve cache a gris; las 999 restantes
                                 -- ya no pagan nada
