-- Desinstalacion inferida por campana
SELECT c.campana,
       COUNT(DISTINCT e.token) AS enviados,
       COUNT(DISTINCT b.token) AS bajas,
       ROUND(100.0 * COUNT(DISTINCT b.token) / COUNT(DISTINCT e.token), 3) AS pct
FROM envios e
JOIN campanas c ON c.id = e.campana_id
LEFT JOIN bajas_token b
       ON b.token = e.token
      AND b.detectada_en BETWEEN e.enviado_en AND e.enviado_en + INTERVAL '7 days'
      AND b.ultima_campana_id = e.campana_id
GROUP BY c.campana
ORDER BY pct DESC;
