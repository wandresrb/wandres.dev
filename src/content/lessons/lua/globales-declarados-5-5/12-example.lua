global X <const>, _G
X = 1           -- ERROR, es de solo lectura
_ENV.X = 1      -- Ok: la ruta explicita no pasa por la declaracion
_G.print(X)     -- Ok
foo()           -- 'foo' puede cambiar cualquier global libremente
