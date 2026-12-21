# Cuanto tarda y cuantos ficheros toca la comprobacion completa
npx tsc --noEmit --extendedDiagnostics | grep -E 'Files:|Total time:|Check time:'

# Que ficheros arrastra una importacion concreta
npx tsc --noEmit --traceResolution 2>&1 | grep -c 'Resolving module'
