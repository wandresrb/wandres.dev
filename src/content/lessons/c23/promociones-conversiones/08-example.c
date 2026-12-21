char c = leer();
if (isspace(c)) { }                    // mal: c puede ser negativo
if (isspace((unsigned char)c)) { }     // bien
