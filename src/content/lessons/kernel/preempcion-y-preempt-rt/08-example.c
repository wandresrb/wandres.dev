/* Un recorrido largo que colaboraria con el planificador */
for (i = 0; i < nr_enorme; i++) {
	procesar(&datos[i]);
	if (need_resched())     /* implicito dentro de cond_resched */
		cond_resched();     /* cede solo si hay algo mas prioritario */
}
