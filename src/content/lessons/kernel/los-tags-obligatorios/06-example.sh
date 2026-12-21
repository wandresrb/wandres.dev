# configura la abreviatura a 12 y genera la etiqueta exacta
git config --global core.abbrev 12
git show -s --format='Fixes: %h ("%s")' abc123def456
# -> Fixes: abc123def456 ("misc: midriver: registra el dispositivo")

# muchos lo guardan como alias reutilizable de por vida
git config --global alias.fixline "show -s --abbrev=12 --format='Fixes: %h (\"%s\")'"
git fixline abc123def456
