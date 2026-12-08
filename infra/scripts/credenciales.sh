# Se carga con `source` desde las recetas plan y aplicar de justfile; no imprime ningún secreto.
# Entrada: CLOUDFLARE_API_TOKEN (el token del grupo, wandres-ci), CLOUDFLARE_ACCOUNT_ID y TOFU_STATE_PASSPHRASE.
# Salida: TF_VAR_state_passphrase para el cifrado y las
# credenciales S3 de R2 del backend, derivadas del token: Access Key ID = id del token y
# Secret Access Key = SHA-256 del token (https://developers.cloudflare.com/r2/api/tokens/).

export TF_VAR_state_passphrase="$TOFU_STATE_PASSPHRASE"

AWS_ACCESS_KEY_ID=$(curl -fsS -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
  "https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/tokens/verify" | jq -er .result.id)
if command -v sha256sum > /dev/null; then
  AWS_SECRET_ACCESS_KEY=$(printf '%s' "$CLOUDFLARE_API_TOKEN" | sha256sum | cut -d' ' -f1)
else
  AWS_SECRET_ACCESS_KEY=$(printf '%s' "$CLOUDFLARE_API_TOKEN" | shasum -a 256 | cut -d' ' -f1)
fi
export AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY
