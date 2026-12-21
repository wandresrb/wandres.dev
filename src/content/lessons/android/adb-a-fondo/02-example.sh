adb devices -l                  # modelo, producto y estado de cada uno
adb -s emulator-5554 shell      # elegir destinatario por numero de serie
export ANDROID_SERIAL=RF8N20    # o fijarlo para toda la sesion
adb -d shell                    # el unico dispositivo USB
adb -e shell                    # el unico emulador

adb kill-server && adb start-server
adb wait-for-device             # util en scripts antes de actuar
adb root                        # solo en compilaciones userdebug o emuladores sin Play
