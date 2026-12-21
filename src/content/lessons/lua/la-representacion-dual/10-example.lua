local t = {}
t.zeta = 1
t.alfa = 2
t[1] = "uno"
t[2] = "dos"

for k, v in pairs(t) do print(k, v) end
-- Imprime 1 y 2 antes que las claves de texto, casi siempre.
-- Y el orden relativo de zeta y alfa depende de sus hashes,
-- que dependen de la semilla aleatoria del estado de Lua.
