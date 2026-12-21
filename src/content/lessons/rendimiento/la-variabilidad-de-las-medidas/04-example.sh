# Diez ejecuciones del MISMO commit, sin cambiar una linea.
for i in $(seq 1 10); do
  npx lhci collect --numberOfRuns=5
  npx lhci assert --preset=lighthouse:no-pwa || true
done
