# Numero de version derivado de algo estrictamente creciente
VERSION_CODE=$(git rev-list --count HEAD)
./gradlew bundleRelease -PversionCode="$VERSION_CODE" -PgitSha="$(git rev-parse --short HEAD)"

# Detener un despliegue por fases sin publicar nada nuevo
bundle exec fastlane run upload_to_play_store track:production rollout:0 skip_upload_aab:true
