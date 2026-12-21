/* Idea esencial de this_cpu_ptr / per_cpu_ptr */
#define per_cpu_ptr(ptr, cpu)  \
	((typeof(ptr))((void *)(ptr) + __per_cpu_offset[cpu]))

/* La copia local usa el offset del nucleo actual, en x86 via %gs */
#define this_cpu_ptr(ptr)      per_cpu_ptr(ptr, smp_processor_id())
