-- Diferencias en diferencias, con la seccion no tocada como control.
-- Si el efecto de la mejora es real, la diferencia de diferencias no es cero.
SELECT
  seccion,
  AVG(CASE WHEN fecha <  '2026-05-01' THEN convirtio END) AS antes,
  AVG(CASE WHEN fecha >= '2026-05-01' THEN convirtio END) AS despues,
  AVG(CASE WHEN fecha >= '2026-05-01' THEN convirtio END)
    - AVG(CASE WHEN fecha <  '2026-05-01' THEN convirtio END) AS delta
FROM sesiones
WHERE fecha BETWEEN '2026-03-01' AND '2026-07-01'
  AND seccion IN ('catalogo', 'blog')   -- catalogo tocado, blog no
GROUP BY seccion;
