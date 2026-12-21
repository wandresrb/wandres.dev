# ¿ya está tu parche en la cola del subsistema o en -next?
git log --oneline linux-next/master | grep -i midriver

# compara lo que enviaste con lo que el mantenedor aplicó de verdad
b4 diff 20260714-midriver-fix@correo.org
