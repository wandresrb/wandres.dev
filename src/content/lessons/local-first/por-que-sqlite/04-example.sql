SELECT c.nombre, u.nombre AS autor, COUNT(*) AS ediciones
FROM documentos d
JOIN carpetas  c ON c.id = d.carpeta_id
JOIN usuarios  u ON u.id = d.autor_id
WHERE d.modificado_en >= :desde
GROUP BY c.id, u.id
HAVING COUNT(*) > 3
ORDER BY ediciones DESC
LIMIT 20;
