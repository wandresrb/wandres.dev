if (in_atomic() || irqs_disabled())
	/* aquí dormir es ilegal, sin importar quién te llamó */
