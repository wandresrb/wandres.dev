#include <linux/gfp.h>
#include <linux/mm.h>

struct conexion {
	u64            id;
	unsigned int   estado;
	void          *buffer;
	/* ~48 bytes en total */
};

/* pido sitio para una 'conexion'... y el buddy me entrega 4096 bytes */
struct page *pg = alloc_pages(GFP_KERNEL, 0);   /* orden 0 = una pagina */
struct conexion *c = page_address(pg);
/* 4096 - 48 = 4048 bytes tirados: 98,8 % de fragmentacion interna */
