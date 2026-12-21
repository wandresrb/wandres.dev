-- Prohibido: la comparacion la invoca table.sort, que es C
table.sort(t, function(a, b) return esperar(pedir_peso(a)) < esperar(pedir_peso(b)) end)

-- Correcto: se espera antes, fuera del marco de C
local peso = {}
for _, v in ipairs(t) do peso[v] = esperar(pedir_peso(v)) end
table.sort(t, function(a, b) return peso[a] < peso[b] end)
