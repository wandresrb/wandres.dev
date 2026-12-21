// En el conjunto común de la biblioteca
public expect annotation class Test()

// En la variante para JUnit 4
public actual typealias Test = org.junit.Test

// En la variante para JUnit 5
public actual typealias Test = org.junit.jupiter.api.Test
