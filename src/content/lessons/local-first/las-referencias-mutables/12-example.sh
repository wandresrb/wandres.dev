git reflog show main
# 97bf1bb main@{0}: commit: dos ficheros

git reset --hard main@{1}     # volver al valor anterior de la rama
git fsck --unreachable        # objetos que ya no alcanza ninguna referencia
