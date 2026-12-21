int leer_campo(struct nodo *n)
{
    int v = n->valor;      /* desreferencia: el compilador deduce que n no es nulo */
    if (n == NULL)         /* comprobacion ahora demostrablemente inutil */
        return -1;
    return v;
}
