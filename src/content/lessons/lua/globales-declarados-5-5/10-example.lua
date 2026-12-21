-- Cabecera recomendada de un fichero en Lua 5.5
global estado, contador          -- las globales que este fichero ESCRIBE
global <const> *                 -- todo lo demas: lectura libre, escritura prohibida

contador = 0                     -- Ok, declarada como escribible
print(math.pi)                   -- Ok, 'print' y 'math' son de solo lectura
contdaor = 1                     -- ERROR de compilacion: es de solo lectura
