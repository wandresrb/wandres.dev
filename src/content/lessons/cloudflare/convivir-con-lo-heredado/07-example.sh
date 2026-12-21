while read ruta; do
  a=$(curl -s -o /dev/null -w "%{http_code} %{redirect_url}" "https://viejo.ejemplo.com$ruta")
  b=$(curl -s -o /dev/null -w "%{http_code} %{redirect_url}" "https://nuevo.ejemplo.com$ruta")
  [ "$a" = "$b" ] || echo "DIFIERE $ruta -> viejo=$a nuevo=$b"
done < inventario-rutas.txt
