sdkmanager --install "system-images;android-36;google_apis;arm64-v8a"

avdmanager list device | head -20
avdmanager create avd -n Pixel8_API36 \
  -k "system-images;android-36;google_apis;arm64-v8a" \
  -d pixel_8

emulator -list-avds
emulator -avd Pixel8_API36 -gpu host -memory 4096 -no-boot-anim
