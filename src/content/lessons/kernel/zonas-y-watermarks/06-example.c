/* include/linux/mmzone.h */
enum zone_watermarks {
	WMARK_MIN,
	WMARK_LOW,
	WMARK_HIGH,
	WMARK_PROMO,
	NR_WMARK
};

struct zone {
	unsigned long		_watermark[NR_WMARK];
	unsigned long		watermark_boost;
	/* ... */
	struct free_area	free_area[NR_PAGE_ORDERS];
	/* ... */
} ____cacheline_internodealigned_in_smp;

#define min_wmark_pages(z)  (z->_watermark[WMARK_MIN]  + z->watermark_boost)
#define low_wmark_pages(z)  (z->_watermark[WMARK_LOW]  + z->watermark_boost)
#define high_wmark_pages(z) (z->_watermark[WMARK_HIGH] + z->watermark_boost)
