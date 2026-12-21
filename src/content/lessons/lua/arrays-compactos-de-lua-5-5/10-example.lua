-- Un millon de valores, misma informacion, tres diseños.
-- Cifras aproximadas para una maquina de 64 bits.

-- A) Secuencia densa en la parte array
--    Lua 5.4:  1000000 * 16  =  ~16 MB
--    Lua 5.5:  1000000 *  9  =   ~9 MB     <- baja al 56 por ciento

-- B) Claves dispersas en la parte hash
--    Lua 5.4:  1048576 * 24  =  ~25 MB
--    Lua 5.5:  1048576 * 24  =  ~25 MB     <- no cambia nada

-- C) Un millon de tablas de tres campos
--    Lua 5.4:  1000000 * (56 + 4*24) + 16 MB  =  ~168 MB
--    Lua 5.5:  1000000 * (56 + 4*24) +  9 MB  =  ~161 MB   <- apenas baja
