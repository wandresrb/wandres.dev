struct bvec_iter {
	sector_t     bi_sector;     /* sector inicial, en unidades de 512 B */
	unsigned int bi_size;       /* bytes que quedan por transferir */
	unsigned int bi_idx;        /* indice del bio_vec actual */
	unsigned int bi_bvec_done;  /* bytes ya hechos dentro del vec actual */
};
