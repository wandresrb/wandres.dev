listOf(1, 2, 3)
    .map { println("map $it"); it * 2 }
    .filter { println("filter $it"); it > 2 }
    .first()
// map 1, map 2, map 3, filter 2, filter 4, filter 6

listOf(1, 2, 3).asSequence()
    .map { println("map $it"); it * 2 }
    .filter { println("filter $it"); it > 2 }
    .first()
// map 1, filter 2, map 2, filter 4  -> y para
