git commit -s                                  # el -s anade tu Signed-off-by
scripts/checkpatch.pl --strict 0001-*.patch    # que no quede ni un aviso
git format-patch -1 --cover-letter             # el parche, con carta si es una serie
scripts/get_maintainer.pl 0001-*.patch         # a quien poner en copia
git send-email --to=... --cc=... 0001-*.patch  # enviarlo a la lista, en texto plano
