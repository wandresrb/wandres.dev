/* espacio de nombres (inode_operations de un directorio) */
struct dentry *simple_lookup(struct inode *, struct dentry *, unsigned int);
int simple_link(struct dentry *, struct inode *, struct dentry *);
int simple_unlink(struct inode *, struct dentry *);
int simple_rmdir(struct inode *, struct dentry *);
int simple_rename(struct mnt_idmap *, struct inode *, struct dentry *,
		  struct inode *, struct dentry *, unsigned int);

/* recorrer un directorio (file_operations), ya empaquetadas: */
extern const struct file_operations simple_dir_operations;
extern const struct inode_operations simple_dir_inode_operations;

/* contenido del archivo servido desde el page cache (address_space_operations) */
int  simple_read_folio(struct file *, struct folio *);
int  simple_write_begin(struct file *, struct address_space *, loff_t pos,
			unsigned len, struct folio **, void **fsdata);
int  simple_write_end(struct file *, struct address_space *, loff_t pos,
		      unsigned len, unsigned copied, struct folio *, void *fsdata);

/* superbloque y ciclo de vida (super_operations) */
int  simple_statfs(struct dentry *, struct kstatfs *);
int  generic_delete_inode(struct inode *);   /* borra al llegar a 0 referencias */

/* no-operaciones para huecos que no aplican */
int  noop_fsync(struct file *, loff_t, loff_t, int);
bool noop_dirty_folio(struct address_space *, struct folio *);
