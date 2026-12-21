curl -X PUT "https://api.cloudflare.com/client/v4/accounts/$ID/d1/database/$DB" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"read_replication": {"mode": "auto"}}'
