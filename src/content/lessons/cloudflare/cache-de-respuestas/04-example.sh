# clave propia: dos peticiones con cuerpos distintos compartiran respuesta
curl -X POST "https://api.cloudflare.com/client/v4/accounts/$CF_ACCOUNT_ID/ai/v1/chat/completions" \
  --header "Authorization: Bearer $CF_API_TOKEN" \
  --header "Content-Type: application/json" \
  --header "cf-aig-cache-key: faq-devoluciones-v3" \
  --header "cf-aig-cache-ttl: 86400" \
  --data '{ "model": "openai/gpt-4.1-mini", "messages": [] }'
