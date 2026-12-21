/* dos inodos en un rename: ambos son la clase i_rwsem */
inode_lock(dir_origen);
inode_lock(dir_destino);   /* lockdep: possible recursive locking! */
