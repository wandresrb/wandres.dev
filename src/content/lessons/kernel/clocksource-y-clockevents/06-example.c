static struct clocksource mi_cs = {
	.name   = "mi-contador",
	.rating = 250,
	.read   = mi_cs_read,
	.mask   = CLOCKSOURCE_MASK(32),
	.flags  = CLOCK_SOURCE_IS_CONTINUOUS,
};

static int __init mi_cs_init(void)
{
	return clocksource_register_hz(&mi_cs, 24000000);  /* 24 MHz */
}
