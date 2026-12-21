table.insert(lista, "cuatro")        -- al final: lista[#lista+1] = v es equivalente
table.insert(lista, 1, "cero")       -- en posicion, desplaza lo demas
table.remove(lista)                  -- quita y devuelve el ultimo
table.remove(lista, 2)               -- borra en posicion y compacta
table.sort(lista)                    -- en el sitio, con el orden de <
table.sort(lista, function(a, b) return #a < #b end)  -- o con comparador
print(table.concat(lista, ", "))     -- une una lista de cadenas o numeros
