git repack -a -d -b                    # incluye mapas de bits de alcanzabilidad
git multi-pack-index write             # un indice unico sobre varios paquetes
git commit-graph write --reachable     # topologia precalculada de los commits
git maintenance run                    # ejecuta el mantenimiento habitual
