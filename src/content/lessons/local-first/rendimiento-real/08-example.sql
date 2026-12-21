-- El diagnostico no cambia porque el disco sea un navegador
EXPLAIN QUERY PLAN
SELECT tipo, count(*) FROM eventos WHERE dia BETWEEN ? AND ? GROUP BY tipo;

ANALYZE;  -- estadisticas frescas para el planificador
