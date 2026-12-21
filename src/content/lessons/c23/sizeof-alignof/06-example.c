/* Alinear el tipo entero, no solo una instancia */
struct alignas(64) nodo_cache {
	long clave;
	void *valor;
};

_Static_assert(sizeof(struct nodo_cache) % alignof(struct nodo_cache) == 0,
               "el tamano siempre es multiplo de la alineacion");
