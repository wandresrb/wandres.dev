-- En una replica parcial esto es una fuente inagotable de filas fantasma
SELECT t.id, u.nombre FROM tareas t JOIN usuarios u ON u.id = t.asignado;

-- La forma correcta asume la ausencia y la hace visible en la interfaz
SELECT t.id, COALESCE(u.nombre, 'sin cargar') AS nombre
FROM tareas t LEFT JOIN usuarios u ON u.id = t.asignado;
