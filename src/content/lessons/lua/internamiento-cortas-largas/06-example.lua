-- Cada vuelta hashea la subcadena y consulta la tabla global,
-- aunque el resultado ya estuviera internado.
local total = 0
for i = 1, #texto - 3 do
  local trozo = texto:sub(i, i + 3)   -- corta: se interna
  if trozo == "ERRO" then total = total + 1 end
end
