SELECT index1 AS ruta,
       SUM(_sample_interval) AS peticiones,
       SUM(double2 * _sample_interval) AS bytes_procesados
FROM TELEMETRIA
WHERE timestamp > NOW() - INTERVAL '1' DAY
GROUP BY ruta
ORDER BY peticiones DESC
