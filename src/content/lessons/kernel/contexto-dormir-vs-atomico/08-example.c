/* CORRECTO: primero el que duerme, dentro el que gira */
mutex_lock(&m);
	spin_lock(&s);
		/* aquí NO puedo dormir: manda el spinlock */
	spin_unlock(&s);
	/* aquí puedo volver a dormir */
mutex_unlock(&m);

/* PROHIBIDO: coger un mutex teniendo un spinlock cogido */
spin_lock(&s);
	mutex_lock(&m);		/* BUG: mutex_lock puede dormir en atómico */
	mutex_unlock(&m);
spin_unlock(&s);
