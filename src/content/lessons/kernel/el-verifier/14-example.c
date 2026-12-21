u64 *contador = bpf_map_lookup_elem(&mapa, &clave);

/* *contador += 1;   <- rechazado: R0 puede ser nulo aquí */

if (!contador)          /* la comprobación que el verificador exige */
	return 0;
*contador += 1;         /* ahora R0 es PTR_TO_MAP_VALUE, se autoriza */
