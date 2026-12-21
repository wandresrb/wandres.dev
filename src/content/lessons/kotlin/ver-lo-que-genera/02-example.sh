kotlinc Ejemplo.kt -d out

# Firmas publicas y privadas, sin cuerpos.
javap -p out/EjemploKt.class

# Con el bytecode de cada metodo.
javap -c -p out/EjemploKt.class

# Todo: constantes, atributos, anotaciones, tabla de excepciones.
javap -v -p out/EjemploKt.class
