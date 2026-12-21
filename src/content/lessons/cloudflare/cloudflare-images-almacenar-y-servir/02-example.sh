curl --request POST \
  https://api.cloudflare.com/client/v4/accounts/$CUENTA/images/v1 \
  --header "Authorization: Bearer $TOKEN" \
  --form 'file=@./foto.jpg' \
  --form 'metadata={"producto":"a-142"}' \
  --form 'requireSignedURLs=false'
