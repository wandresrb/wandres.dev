#include <linux/percpu_counter.h>

struct percpu_counter bloques_libres;
percpu_counter_init(&bloques_libres, 0, GFP_KERNEL);

/* Camino caliente: casi siempre solo toca el delta del nucleo local */
percpu_counter_add(&bloques_libres, -1);

/* Lectura barata y aproximada: devuelve solo el acumulado global */
s64 aprox = percpu_counter_read(&bloques_libres);

/* Lectura exacta: bloquea y suma el global mas todos los deltas */
s64 exacto = percpu_counter_sum(&bloques_libres);

percpu_counter_destroy(&bloques_libres);
