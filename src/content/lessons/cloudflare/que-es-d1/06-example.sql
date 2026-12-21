-- las relaciones se consultan en la base, no en memoria del Worker
SELECT u.email, count(p.id) AS pedidos
FROM usuarios u
LEFT JOIN pedidos p ON p.usuario_id = u.id
GROUP BY u.id
ORDER BY pedidos DESC;
