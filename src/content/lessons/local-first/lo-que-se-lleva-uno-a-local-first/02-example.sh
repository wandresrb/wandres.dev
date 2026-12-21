cd /tmp/almacen
git cat-file --batch-all-objects --batch-check='%(objectname)' | wc -l   # capa inmutable
git for-each-ref --format='%(refname)' | wc -l                           # capa mutable
