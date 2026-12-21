# Tocar el pasado obliga a recrear todos sus descendientes
git log --format='%h %s'
git rebase --force-rebase --root
git log --format='%h %s'   # ninguna direccion coincide con la anterior
