-- Un millon de enteros como secuencia densa, en 5.5
-- 56 + 1000000 * 9  =  ~8,6 MB

-- Los mismos valores con claves dispersas, en la parte hash
-- 56 + 1048576 * 24 =  ~24 MB   (casi el triple)

-- Un millon de puntos como tabla por registro
-- contenedor:  1000000 * 9                     =  ~8,6 MB
-- cada punto:  56 de cabecera + 4 nodos * 24   =  152 bytes
-- total:       ~152 MB, mas la presion sobre el recolector

-- Los mismos puntos como tres vectores paralelos
-- 3 * (56 + 1000000 * 9)                       =  ~26 MB
