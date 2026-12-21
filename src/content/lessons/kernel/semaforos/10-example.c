/* casi siempre así: cedemos ante señales y evitamos tareas inmatables */
if (down_interruptible(&sem))
	return -ERESTARTSYS;

/* down() a secas: solo si es literalmente imposible que no se libere */
