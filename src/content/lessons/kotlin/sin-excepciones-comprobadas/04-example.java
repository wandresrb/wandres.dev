// La interfaz funcional no declara nada, asi que esto no compila
Stream<String> textos = rutas.stream().map(ruta -> Files.readString(ruta));
