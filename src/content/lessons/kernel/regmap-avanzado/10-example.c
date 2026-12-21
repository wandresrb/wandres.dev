static int sensor_suspend(struct device *dev)
{
	struct regmap *map = dev_get_regmap(dev, NULL);

	regcache_cache_only(map, true);   /* desde aqui, ni una lectura al bus */
	regcache_mark_dirty(map);         /* al reanudar habra que reescribir */
	/* ...cortar la alimentacion del chip... */
	return 0;
}

static int sensor_resume(struct device *dev)
{
	struct regmap *map = dev_get_regmap(dev, NULL);

	/* ...restaurar la alimentacion; el chip vuelve a valores de reset... */
	regcache_cache_only(map, false);
	return regcache_sync(map);        /* reescribe solo lo que cambio */
}
