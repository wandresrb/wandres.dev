-- El cursor es el par (creado_en, id) del ultimo elemento entregado.
SELECT id, nombre, creado_en
FROM pedidos
WHERE (creado_en, id) < ($1, $2)
ORDER BY creado_en DESC, id DESC
LIMIT 50;
