local contenido = io.open("datos.bin", "rb"):read("a")   -- cadena larga
print(#contenido)                    -- gratis: la longitud esta almacenada
local cache = {}
cache[contenido] = true              -- aqui, y solo aqui, se hashea
cache[contenido] = false             -- ya esta hasheado: no se repite
