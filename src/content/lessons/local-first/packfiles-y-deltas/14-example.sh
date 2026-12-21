git index-pack --stdin --fix-thin < /tmp/prueba.pack
git verify-pack -v .git/objects/pack/*.idx | tail -2
