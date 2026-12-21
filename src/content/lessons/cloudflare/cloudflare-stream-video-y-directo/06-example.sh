curl --request POST \
  https://api.cloudflare.com/client/v4/accounts/$CUENTA/stream/live_inputs \
  --header "Authorization: Bearer $TOKEN" \
  --data '{"meta":{"name":"canal-principal"},"recording":{"mode":"automatic"},"deleteRecordingAfterDays":90}'
