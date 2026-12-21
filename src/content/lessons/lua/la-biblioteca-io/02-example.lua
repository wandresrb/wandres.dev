print(io.type(io.stdout))          --> file
print(io.type(42))                 --> nil

local anterior = io.output()       -- leer la ranura sin tocarla
io.output("salida.txt")            -- redirigir toda escritura posterior
io.write("esto va al fichero\n")
io.output(anterior)                -- restaurar
