# Cada uno de estos actua sobre un Worker distinto
wrangler deploy --env production
wrangler secret put STRIPE_KEY --env production
wrangler tail --env production
wrangler versions upload --env staging
wrangler d1 execute pedidos-prod --env production --command "select 1"
