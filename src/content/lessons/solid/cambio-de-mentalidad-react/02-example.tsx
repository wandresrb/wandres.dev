// React: si olvidas userId en el array, el efecto usa un valor rancio
useEffect(() => { cargar(userId); }, [userId]);

// Solid: lees userId dentro; la suscripcion es exacta por construccion
createEffect(() => { cargar(userId()); });
