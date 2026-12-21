-- Incorrecto: el receptor desaparece por el camino
boton.onclick = obj.manejar

-- Correcto: el closure captura obj y restaura el contrato
boton.onclick = function(...) return obj:manejar(...) end
