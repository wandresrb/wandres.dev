# Sube un secreto: wrangler pide el valor por entrada oculta y lo cifra
wrangler secret put STRIPE_KEY

# Sin interaccion (util en CI): el valor entra por stdin
echo "$STRIPE_KEY" | wrangler secret put STRIPE_KEY

# Lista los secretos existentes: solo nombres, nunca valores
wrangler secret list

# Elimina uno
wrangler secret delete STRIPE_KEY
