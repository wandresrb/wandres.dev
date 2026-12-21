struct inode *inode = iget_locked(sb, ino);  /* busca en el icache o reserva */
if (inode->i_state & I_NEW) {
	/* recien reservado: hay que llenarlo desde el disco */
	ext4_read_inode(inode);                /* lee el inodo on-disk */
	unlock_new_inode(inode);               /* publícalo, ya es visible */
}
/* ... usar el inodo ... */
iput(inode);                                   /* suelta la referencia */
