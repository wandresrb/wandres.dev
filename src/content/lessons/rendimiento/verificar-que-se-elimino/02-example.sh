#!/usr/bin/env bash
# diferencial.sh — cuanto pesa de verdad una importacion
set -e
ENTRADA=src/main.ts

cp "$ENTRADA" /tmp/entrada.bak
npm run build --silent >/dev/null
BASE=$(cat dist/assets/*.js | brotli -c | wc -c)

# Anade la importacion sospechosa y un uso minimo que impida su eliminacion
cat >> "$ENTRADA" <<'EOF'
import { funcionSospechosa } from 'la-biblioteca';
globalThis.__sonda = funcionSospechosa;
EOF

npm run build --silent >/dev/null
CON=$(cat dist/assets/*.js | brotli -c | wc -c)

cp /tmp/entrada.bak "$ENTRADA"
echo "base:  $BASE bytes"
echo "con:   $CON bytes"
echo "coste: $(( (CON - BASE) / 1024 )) KB brotli"
