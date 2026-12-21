// Seguro: el lector antiguo lo ignora, el nuevo lo suple
agregar({ campo: "prioridad", opcional: true, defecto: "normal" });

// Ruptura disfrazada: para la version antigua esto es un borrado
renombrar({ de: "autor", a: "creadoPor" });

// Ruptura silenciosa: la forma no cambia, el significado si
cambiarUnidad({ campo: "duracion", antes: "minutos", ahora: "segundos" });

// Ruptura en las dos direcciones a la vez
estrechar({ campo: "titulo", antes: "cualquier cadena", ahora: "hasta 80 caracteres" });
