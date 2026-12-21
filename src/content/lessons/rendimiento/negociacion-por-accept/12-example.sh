for a in 'image/avif,*/*' 'image/webp,*/*' '*/*'; do
  printf '%-22s -> ' "$a"
  curl -s -o /dev/null -w '%{content_type}\n' \
    -H "Accept: $a" https://ejemplo.com/img/foto.jpg
done
