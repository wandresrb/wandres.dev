# Funciones cuya comprobacion de tipos supera los 200 ms
xcodebuild -scheme App build \
  OTHER_SWIFT_FLAGS="-Xfrontend -warn-long-function-bodies=200" \
  | grep "warning:.*ms"
