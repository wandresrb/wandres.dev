curl --request POST \
  https://api.cloudflare.com/client/v4/accounts/$CUENTA/stream/copy \
  --header "Authorization: Bearer $TOKEN" \
  --data '{"url":"https://mi-bucket.ejemplo.com/clase-07.mp4","meta":{"name":"Clase 07"}}'
