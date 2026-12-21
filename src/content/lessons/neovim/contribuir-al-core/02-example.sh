git switch -c fix-extmark-rango
# ... cambio minimo, mas una prueba que falla sin el ...
git commit -m "fix(api): validar el rango final en nvim_buf_set_extmark

Antes de este cambio, un end_row fuera del buffer provocaba un
recorte silencioso en lugar de un error, lo que ocultaba errores
en los plugins que calculan mal sus rangos.

Fixes #12345"
