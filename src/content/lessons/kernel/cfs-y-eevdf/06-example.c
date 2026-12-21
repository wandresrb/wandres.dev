struct sched_entity {
	struct load_weight	load;         /* peso, derivado de nice */
	struct rb_node		run_node;
	u64			deadline;     /* plazo virtual: la clave del arbol */
	u64			min_vruntime; /* aumento: minimo del subarbol */
	u64			vruntime;     /* tiempo virtual consumido */
	s64			vlag;         /* lag virtual: deuda de servicio */
	u64			slice;        /* r_i: la rodaja pedida (latencia) */
	u64			sum_exec_runtime;
	struct sched_avg	avg;          /* PELT: seguimiento de carga */
};
