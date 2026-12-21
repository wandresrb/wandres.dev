# Volcar el estado de todos los canales antes de publicar
fastlane run google_play_track_version_codes track:production
fastlane run google_play_track_version_codes track:beta
fastlane run google_play_track_version_codes track:alpha
fastlane run google_play_track_version_codes track:internal

# Regla que debe cumplirse siempre antes de subir
#   codigo_nuevo mayor que el maximo de todos los canales
