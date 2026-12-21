# Con cualquier validador de JSON Schema
bunx ajv-cli validate \
  -s node_modules/@tauri-apps/cli/config.schema.json \
  -d src-tauri/tauri.conf.json
