# Lo que el otro extremo anuncia: sus punteros y nada mas
git ls-remote /tmp/otro-repo

# Que objetos tengo yo que no alcanza ninguna de mis referencias conocidas
git rev-list --objects --not --all | head

# Cuanto se han separado dos lineas y donde divergieron
git rev-list --left-right --count main...origin/main
git merge-base main origin/main
