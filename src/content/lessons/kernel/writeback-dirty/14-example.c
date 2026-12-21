struct address_space {
	/* ... */
	errseq_t wb_err;   /* secuencia de errores de writeback del archivo */
};
/* cada open recuerda el punto que ya vio; fsync devuelve el error una vez por fd */
int err = file_check_and_advance_wb_err(file);
