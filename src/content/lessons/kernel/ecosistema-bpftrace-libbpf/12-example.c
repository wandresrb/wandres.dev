#include "minimal.skel.h"

int main(void)
{
	struct minimal_bpf *skel = minimal_bpf__open_and_load();  /* verifica y reubica */
	if (!skel)
		return 1;
	if (minimal_bpf__attach(skel))         /* engancha cada SEC() a su gancho */
		goto limpiar;

	/* ... consumir el ring buffer hasta recibir señal de parada ... */

limpiar:
	minimal_bpf__destroy(skel);
	return 0;
}
