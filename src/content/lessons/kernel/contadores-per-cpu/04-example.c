struct percpu_counter {
	raw_spinlock_t lock;     /* protege 'count' durante los volcados */
	s64 count;               /* acumulado global, aproximado          */
	s32 __percpu *counters;  /* delta pequeno por CPU                  */
};
