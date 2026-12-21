/* include/linux/jiffies.h -- comparaciones a prueba de wraparound */
#define time_after(a, b)  \
	(typecheck(unsigned long, a) && \
	 typecheck(unsigned long, b) && \
	 ((long)((b) - (a)) < 0))
#define time_before(a, b)  time_after(b, a)
