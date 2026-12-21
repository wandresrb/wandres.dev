/* el desplazamiento de i_ino se resuelve al cargar, no al compilar */
u64 inodo = BPF_CORE_READ(file, f_inode, i_ino);
