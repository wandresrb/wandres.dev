/* include/linux/vmalloc.h  (campos principales) */
struct vm_struct {
	struct vm_struct	*next;
	void			*addr;      /* inicio del rango virtual */
	unsigned long		size;
	unsigned long		flags;
	struct page		**pages;    /* el array de paginas sueltas */
	unsigned int		nr_pages;
	phys_addr_t		phys_addr;
	const void		*caller;    /* quien reservo: visible en vmallocinfo */
};
