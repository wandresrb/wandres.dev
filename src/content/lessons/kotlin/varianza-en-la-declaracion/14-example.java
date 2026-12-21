// Java: la varianza se escribe una vez por cada uso
static void volcar(List<? extends Animal> origen, List<? super Perro> destino) {
    for (Animal a : origen) { /* ... */ }
}
