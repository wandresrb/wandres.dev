cd /tmp/almacen
git count-objects -vH        # cuantos sueltos y cuantos empaquetados

git gc                       # empaqueta y limpia lo caducado
git count-objects -vH

ls .git/objects/pack/
# pack-b15a2d84fbb194e0af676c0d638546ff0a6103a6.idx
# pack-b15a2d84fbb194e0af676c0d638546ff0a6103a6.pack
