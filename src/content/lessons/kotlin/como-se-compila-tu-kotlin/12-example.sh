kotlinc Utiles.kt -d salida/
javap -p -c salida/app/texto/UtilesKt.class
javap -p -v salida/app/texto/UtilesKt.class | head -40
