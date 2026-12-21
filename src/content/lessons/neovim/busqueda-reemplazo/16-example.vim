" intercambiar dos columnas separadas por coma
:%s/\v(\w+), (\w+)/\2 \1/

" convertir let en const
:%s/\vlet (\w+) \= /const \1 = /
