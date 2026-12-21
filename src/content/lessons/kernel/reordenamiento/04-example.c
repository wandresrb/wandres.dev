int data;
int ready;

/* CPU 0: productor */
void publicar(void)
{
	data = 42;      /* (1) escribe el dato */
	ready = 1;      /* (2) anuncia que está listo */
}

/* CPU 1: consumidor */
void consumir(void)
{
	while (ready == 0)   /* (3) espera el anuncio */
		;
	usar(data);          /* (4) lee el dato */
}
