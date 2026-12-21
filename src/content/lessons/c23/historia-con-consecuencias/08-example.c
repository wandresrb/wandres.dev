int contiene(const char *s, char c)
{
    /* strlen devuelve size_t, que no tiene signo */
    for (int i = 0; i < strlen(s); i++)   /* comparacion signed contra unsigned */
        if (s[i] == c) return 1;
    return 0;
}
