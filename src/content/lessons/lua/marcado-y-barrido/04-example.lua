-- Lo que un ciclo completo hace, visto desde fuera:
--   1. pausa      esperar a que la memoria crezca lo suficiente
--   2. marcado    tenir de gris las raices y propagar hasta vaciar
--   3. atomico    cerrar el marcado sin interrupciones y cambiar el blanco
--   4. barrido    liberar lo que quedo con el blanco viejo
--   5. finales    ejecutar los finalizadores pendientes

print(collectgarbage("count"))   -- kilobytes en uso, con decimales
collectgarbage("collect")        -- fuerza un ciclo completo
print(collectgarbage("count"))   -- lo que de verdad estaba vivo
