adb push datos.json /sdcard/Download/
adb pull /sdcard/Download/informe.csv .

# extraer la base de datos privada de una app depurable sin corromperla
adb exec-out run-as com.ejemplo.app cat databases/app.db > app.db
adb shell run-as com.ejemplo.app ls -l databases/
