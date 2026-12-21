# Detener de inmediato el despliegue de la version en curso
fastlane supply --track production --rollout 0 --skip_upload_aab

# Mitigacion real: publicar el codigo anterior con codigo de version superior
./gradlew :app:bundleRelease -PversionCodeOverride=413
fastlane supply \
  --aab app/build/outputs/bundle/release/app-release.aab \
  --track production --rollout 1.0
