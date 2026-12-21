sdkmanager --list_installed
sdkmanager --list | head -50

sdkmanager --install "platforms;android-36" \
           "build-tools;36.0.0" \
           "platform-tools" \
           "system-images;android-36;google_apis;arm64-v8a"

sdkmanager --update
sdkmanager --uninstall "build-tools;34.0.0"
yes | sdkmanager --licenses          # imprescindible en integracion continua
