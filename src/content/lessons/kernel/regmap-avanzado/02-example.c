static const struct regmap_config cfg = {
	.reg_bits = 8,
	.val_bits = 8,
	.max_register = 0x7f,
	.cache_type = REGCACHE_MAPLE,    /* cache dispersa moderna, maple tree */
};
