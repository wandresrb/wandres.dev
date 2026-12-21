-- MAL: cuenta filas muestreadas, no la realidad
SELECT blob1 AS ruta, COUNT(*) FROM metricas_app GROUP BY ruta;

-- BIEN: estima el total real ponderando por el intervalo
SELECT blob1 AS ruta,
       SUM(_sample_interval)              AS peticiones_reales,
       SUM(_sample_interval * double1)    AS suma_duracion_real
FROM metricas_app
WHERE timestamp > NOW() - INTERVAL '1' HOUR
GROUP BY ruta ORDER BY peticiones_reales DESC;
