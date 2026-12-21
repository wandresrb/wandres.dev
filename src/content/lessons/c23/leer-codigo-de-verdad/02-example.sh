git clone --filter=blob:none https://github.com/redis/redis   # historia sin blobs
git log -S 'dictRehash' --oneline -- src/dict.c    # el commit que la introdujo
git log --follow -p -- src/ae.c                    # historia completa del fichero
git blame -L 120,160 src/dict.c                    # quien escribio estas lineas
git show <hash>                                    # el mensaje: el porque
