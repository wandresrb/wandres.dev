print(variableQueNoExiste)     --> nil, sin error alguno
print(_G.variableQueNoExiste)  --> nil, es literalmente lo mismo

contdor = 0                    -- errata: crea una global nueva en silencio
contador = contador + 1        -- error: attempt to perform arithmetic on a nil value
