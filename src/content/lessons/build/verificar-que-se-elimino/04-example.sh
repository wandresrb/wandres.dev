# Construye para produccion y busca un simbolo que deberia haber desaparecido
vite build
grep -r "resta" dist/            # sin resultados = podado; con resultados = sobrevivio
