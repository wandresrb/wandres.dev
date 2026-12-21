# smoke test que bloquea la promocion si algo falla
DEPLOY_URL="$(pnpm run deploy --json | jq -r .url)"
curl -fsS "$DEPLOY_URL/healthz" || exit 1
curl -fsS "$DEPLOY_URL/" > /dev/null || exit 1
echo "sano: promoviendo el alias a produccion"
