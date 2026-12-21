/* Firma tipica de una extension nativa: recibe y devuelve objetos del interprete */
static PyObject *mi_funcion(PyObject *self, PyObject *args)
{
    const char *texto;
    if (!PyArg_ParseTuple(args, "s", &texto))
        return NULL;              /* propagar el error del interprete */

    /* aqui mandas tu: memoria manual, sin recolector que te cubra */

    return PyUnicode_FromString(texto);   /* devuelve una nueva referencia */
}
