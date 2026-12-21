# Busca en el build de cliente cualquier rastro de un secreto conocido
grep -r "fragmento-del-secreto" dist/client/ && echo "FUGA" || echo "limpio"
