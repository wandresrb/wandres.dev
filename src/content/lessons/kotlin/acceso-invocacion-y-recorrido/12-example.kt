operator fun ClosedRange<java.time.LocalDate>.iterator(): Iterator<java.time.LocalDate> =
    object : Iterator<java.time.LocalDate> {
        private var actual = start
        override fun hasNext() = actual <= endInclusive
        override fun next() = actual.also { actual = it.plusDays(1) }
    }

for (dia in inicio..fin) registrar(dia)
