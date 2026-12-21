struct recurso *r = buscar_en_tabla(clave);   /* puede estar muriendo */

if (r && kref_get_unless_zero(&r->refcount)) {
	/* referencia tomada con exito: el objeto sigue vivo, es nuestro */
} else {
	/* ya estaba en camino de liberarse: trátalo como no encontrado */
}
