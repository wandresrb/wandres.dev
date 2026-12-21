# Publicar en un canal desde integracion continua, con la API de publicacion
./gradlew :app:bundleRelease
fastlane supply \
  --aab app/build/outputs/bundle/release/app-release.aab \
  --track internal \
  --release_status draft

# Promocionar lo ya revisado a produccion sin reconstruir
fastlane supply \
  --track internal \
  --track_promote_to production \
  --rollout 0.05
