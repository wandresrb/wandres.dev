# Leer los tres numeros de un APK ya construido
aapt2 dump badging app-release.apk | grep -E "sdkVersion|targetSdkVersion"

# Lo mismo para un Android App Bundle
bundletool dump manifest --bundle app-release.aab | grep -i sdk
