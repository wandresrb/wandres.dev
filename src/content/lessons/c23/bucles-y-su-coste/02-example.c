/* estas tres construcciones generan el mismo grafo de flujo */
for (size_t i = 0; i < n; i++) trabajo(i);

size_t i = 0;
while (i < n) { trabajo(i); i++; }

size_t j = 0;
if (n > 0) do { trabajo(j); j++; } while (j < n);
