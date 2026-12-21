git switch -c primer-parche v6.12
$EDITOR drivers/misc/midriver.c          # el arreglo, pequeño y real
git add -p && git commit -s              # commit atómico y firmado (56.1)
scripts/checkpatch.pl --strict $(git format-patch -1)   # limpio (9.2)
scripts/get_maintainer.pl 0001-*.patch   # a quién enviar (56.2)
git send-email --to=... --cc=... 0001-*.patch
# ... llega el feedback: iteras a v2, v3 (56.3), recoges Reviewed-by ...
# ... y un día en la bandeja: "Applied, thanks" ...
