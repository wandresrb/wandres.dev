// Carril urgente: el input debe responder al instante
setTexto(e.currentTarget.value);

// Carril diferido: la búsqueda pesada que ese texto dispara puede esperar
startTransition(() => setConsulta(e.currentTarget.value));
