/* include/linux/mmzone.h */
enum zone_type {
	ZONE_DMA,	/* direcciones bajas para DMA heredado (ISA) */
	ZONE_DMA32,	/* por debajo de 4 GiB, para DMA de 32 bits */
	ZONE_NORMAL,	/* memoria de trabajo, mapeada directamente */
	ZONE_MOVABLE,	/* solo asignaciones movibles o reclamables */
	ZONE_DEVICE,	/* memoria de dispositivo o persistente (pmem) */
	__MAX_NR_ZONES
};
