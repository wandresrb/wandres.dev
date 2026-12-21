curl -s -o /dev/null -D - https://ejemplo.com/img/foto.jpg \
  -H 'Accept: image/avif,image/webp,*/*' | grep -i -E 'content-type|vary'
