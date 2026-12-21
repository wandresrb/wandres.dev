struct clocksource {
	u64 (*read)(struct clocksource *cs);
	u64			mask;    /* mascara de bits del contador */
	u32			mult;    /* multiplicador ciclos -> ns   */
	u32			shift;   /* desplazamiento de la conversion */
	u64			max_idle_ns;
	int			rating;  /* calidad: mayor es mejor */
	const char		*name;
	struct list_head	list;
	unsigned long		flags;
	/* ... */
};
