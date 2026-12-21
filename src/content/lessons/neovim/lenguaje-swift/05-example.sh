brew install xcode-build-server

# En la raíz del proyecto (donde vive el .xcodeproj o el .xcworkspace):
xcode-build-server config -project MiApp.xcodeproj -scheme MiApp
# o, para un workspace:
xcode-build-server config -workspace MiApp.xcworkspace -scheme MiApp
