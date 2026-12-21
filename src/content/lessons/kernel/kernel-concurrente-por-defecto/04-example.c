/* NO reentrante: el buffer estatico se comparte entre invocaciones */
static char buffer[128];

static void formatea(const char *s)
{
	strscpy(buffer, s, sizeof(buffer));   /* otra entrada aqui lo pisa */
	usar(buffer);                          /* y ya lees datos ajenos */
}
