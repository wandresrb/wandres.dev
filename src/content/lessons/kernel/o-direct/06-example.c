struct statx stx;
statx(fd, "", AT_EMPTY_PATH, STATX_DIOALIGN, &stx);
/* stx.stx_dio_mem_align    -> alineacion exigida al buffer en memoria */
/* stx.stx_dio_offset_align -> alineacion exigida a offset y longitud */
