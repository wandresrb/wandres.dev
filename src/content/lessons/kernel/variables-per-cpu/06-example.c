unsigned long total = 0;
int cpu;

for_each_possible_cpu(cpu)
	total += per_cpu(stats.paquetes, cpu);   /* copia de un CPU concreto */
