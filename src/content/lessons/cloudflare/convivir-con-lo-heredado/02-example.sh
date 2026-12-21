npm install --save-dev wrangler@^4.0.0
npx wrangler pages functions build --outdir=./dist/worker/
npx wrangler deploy --dry-run
