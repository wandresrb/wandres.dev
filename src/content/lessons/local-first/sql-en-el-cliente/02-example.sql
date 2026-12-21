EXPLAIN QUERY PLAN
SELECT c.nombre, COUNT(*) AS n
FROM documentos d JOIN carpetas c ON c.id = d.carpeta_id
WHERE d.modificado_en >= :desde
GROUP BY c.id;
