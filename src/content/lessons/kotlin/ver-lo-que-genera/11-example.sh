# El patron completo, reproducible en cualquier caso.
kotlinc Caso.kt -d out
javap -c -p out/CasoKt.class | head -60
