-- Consulta sobre el conjunto de datos publico de experiencia de usuario.
-- Percentil 75 de LCP en movil, tu sitio frente a tres competidores.
SELECT
  origin,
  ROUND(percentiles.p75 / 1000, 2) AS lcp_p75_segundos
FROM `chrome-ux-report.materialized.device_summary`
WHERE date = '2026-07-01'
  AND device = 'phone'
  AND origin IN (
    'https://tusitio.com',
    'https://competidor-a.com',
    'https://competidor-b.com',
    'https://competidor-c.com'
  )
ORDER BY lcp_p75_segundos;
