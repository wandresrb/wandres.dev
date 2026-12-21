curl -X GET "https://api.cloudflare.com/client/v4/accounts/$ID/d1/database/$DB" \
  -H "Authorization: Bearer $TOKEN"
# el campo read_replication.mode sera auto o disabled
