adb shell am broadcast \
  -a "androidx.work.diagnostics.REQUEST_DIAGNOSTICS" \
  -p com.ejemplo.miapp

adb logcat -s WM-DiagnosticsWrkr
