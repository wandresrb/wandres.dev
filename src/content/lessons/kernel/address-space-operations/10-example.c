/* así llena ext4 un folio bajo demanda */
static const struct address_space_operations ext4_aops = {
	.read_folio     = ext4_read_folio,
	.readahead      = ext4_readahead,
	.writepages     = ext4_writepages,
	.dirty_folio    = ext4_dirty_folio,
	.write_begin    = ext4_write_begin,
	.write_end      = ext4_write_end,
	.direct_IO      = noop_direct_IO,
	.migrate_folio  = buffer_migrate_folio,
};
