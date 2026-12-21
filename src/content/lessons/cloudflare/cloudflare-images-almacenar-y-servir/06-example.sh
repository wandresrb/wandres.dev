curl "https://api.cloudflare.com/client/v4/accounts/$CUENTA/images/v1/variants" \
  --header "Authorization: Bearer $TOKEN" \
  --header "Content-Type: application/json" \
  --data '{"id":"miniatura","options":{"fit":"scale-down","width":150,"height":150,"metadata":"none"},"neverRequireSignedURLs":true}'
