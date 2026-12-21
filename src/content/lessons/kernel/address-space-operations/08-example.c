/* include/linux/fs.h (recortado) */
struct address_space_operations {
	int  (*read_folio)(struct file *, struct folio *);
	void (*readahead)(struct readahead_control *);
	int  (*writepages)(struct address_space *, struct writeback_control *);
	bool (*dirty_folio)(struct address_space *, struct folio *);
	int  (*write_begin)(struct file *, struct address_space *, loff_t pos,
	                    unsigned len, struct folio **, void **fsdata);
	int  (*write_end)(struct file *, struct address_space *, loff_t pos,
	                  unsigned len, unsigned copied, struct folio *, void *fsdata);
	ssize_t (*direct_IO)(struct kiocb *, struct iov_iter *);
	int  (*migrate_folio)(struct address_space *, struct folio *dst,
	                      struct folio *src, enum migrate_mode);
	void (*invalidate_folio)(struct folio *, size_t offset, size_t len);
	bool (*release_folio)(struct folio *, gfp_t);
};
