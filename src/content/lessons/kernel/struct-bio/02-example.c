struct bio {
	struct bio          *bi_next;      /* enlace en la request que la agrupa */
	struct block_device *bi_bdev;      /* el dispositivo destino */
	blk_opf_t            bi_opf;        /* operacion (bits bajos) + banderas (altos) */
	unsigned short       bi_flags;
	blk_status_t         bi_status;     /* resultado, al completarse */
	struct bvec_iter     bi_iter;       /* sector + cuanto queda por transferir */
	bio_end_io_t        *bi_end_io;     /* callback de completado */
	void                *bi_private;    /* dato opaco del emisor */
	unsigned short       bi_vcnt;       /* cuantos bio_vec hay poblados */
	unsigned short       bi_max_vecs;   /* capacidad del arreglo */
	struct bio_vec      *bi_io_vec;     /* el arreglo de segmentos */
	atomic_t             __bi_cnt;      /* cuenta de referencias */
	struct bio_vec       bi_inline_vecs[]; /* vecs pequenos, en linea */
};
