if (inode1 > inode2)
	swap(inode1, inode2);

inode_lock(inode1);                          /* subclase normal  */
inode_lock_nested(inode2, I_MUTEX_CHILD);    /* subclase distinta */
