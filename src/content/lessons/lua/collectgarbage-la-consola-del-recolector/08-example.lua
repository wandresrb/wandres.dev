-- Patron valido: el programa decide cuando se recolecta.
collectgarbage("stop")

while corriendo do
  procesar_entrada()
  actualizar_mundo()
  dibujar()
  -- En el hueco entre imagenes, un mordisco controlado:
  local sobra = presupuesto_restante_ms()
  if sobra > 2 then collectgarbage("step", 8) end
end
