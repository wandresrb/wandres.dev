const [tareas, setTareas] = createSignal([{ id: 1, hecha: false }]);

// MAL: muta en sitio, misma referencia, no notifica
const t = tareas();
t.push({ id: 2, hecha: false });
setTareas(t); // === dice que es el mismo array -> nadie se entera

// BIEN: referencia nueva
setTareas((prev) => [...prev, { id: 2, hecha: false }]);
