$ANDROID_HOME/
  cmdline-tools/latest/bin/    # sdkmanager, avdmanager, apkanalyzer, retrace
  platform-tools/              # adb, fastboot: una sola version, siempre la ultima
  platforms/android-36/        # android.jar: las firmas de la API contra las que compilas
  build-tools/36.0.0/          # aapt2, d8, r8, zipalign, apksigner
  emulator/                    # el binario de QEMU y sus aceleradores
  system-images/               # las imagenes de sistema que ejecutan los emuladores
  ndk/27.2.12479018/           # compilador de C y C++ para codigo nativo
  cmake/                       # el generador de builds nativos
  licenses/                    # los hashes de licencia aceptados
