# reintenta hasta 3 veces con espera creciente y corta a los 4 segundos
curl "https://gateway.ai.cloudflare.com/v1/$CF_ACCOUNT_ID/mi-gateway/workers-ai/@cf/meta/llama-3.3-70b-instruct-fp8-fast" \
  --header "Authorization: Bearer $CF_API_TOKEN" \
  --header "Content-Type: application/json" \
  --header "cf-aig-request-timeout: 4000" \
  --header "cf-aig-max-attempts: 3" \
  --header "cf-aig-retry-delay: 500" \
  --header "cf-aig-backoff: exponential" \
  --data '{"prompt": "Explica el backoff exponencial"}'
