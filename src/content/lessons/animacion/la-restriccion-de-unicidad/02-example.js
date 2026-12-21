const t = document.startViewTransition(mutacion);
t.ready.catch((err) => console.warn('Transicion saltada:', err));
