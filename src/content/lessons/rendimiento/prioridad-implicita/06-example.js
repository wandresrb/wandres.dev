// Datos criticos con la prioridad alta por defecto.
const usuario = await fetch('/api/usuario');

// Datos secundarios que no deben competir con los anteriores.
const sugerencias = await fetch('/api/sugerencias', { priority: 'low' });
