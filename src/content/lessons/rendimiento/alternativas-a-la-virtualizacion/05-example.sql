SELECT id, nombre, creado_en
FROM pedidos
ORDER BY creado_en DESC
LIMIT 50 OFFSET 100000;
