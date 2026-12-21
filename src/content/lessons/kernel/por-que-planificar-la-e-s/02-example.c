/* include/linux/blk_types.h — el bio describe una transferencia contigua */
struct bio {
	struct bio		*bi_next;	/* encadenado dentro de una request */
	struct block_device	*bi_bdev;	/* a que dispositivo va */
	blk_opf_t		bi_opf;		/* REQ_OP_READ o REQ_OP_WRITE, mas flags */
	struct bvec_iter	bi_iter;	/* sector de inicio y bytes restantes */
	bio_end_io_t		*bi_end_io;	/* callback al completar */
	void			*bi_private;
	struct bio_vec		*bi_io_vec;	/* vector de pagina, offset y longitud */
	unsigned short		bi_vcnt;
	/* ... */
};

struct bvec_iter {
	sector_t	bi_sector;	/* sector de 512 B donde empieza */
	unsigned int	bi_size;	/* bytes que faltan por transferir */
	unsigned int	bi_idx;		/* segmento actual en bi_io_vec */
};
