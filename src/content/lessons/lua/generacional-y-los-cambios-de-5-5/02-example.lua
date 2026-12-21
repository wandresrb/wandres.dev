local mundo = { entidades = {} }         -- tras un rato, mundo ya es viejo
collectgarbage("generational")

for i = 1, 1000 do
  -- Cada insercion en una tabla vieja activa la barrera:
  -- mundo.entidades pasa a la lista de tocados y sera revisada
  -- en la proxima recoleccion menor.
  mundo.entidades[i] = { vida = 100, pos = { x = 0, y = 0 } }
end
