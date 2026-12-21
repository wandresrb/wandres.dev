import Benchmark

let suite = BenchmarkSuite(name: "Despacho") { suite in
    let datos = cargarDesdeArchivo()          // no constante en tiempo de compilacion

    suite.benchmark("concreto") {
        var total = 0.0
        for f in datos.circulos { total += f.area }
        sumidero(total)
    }

    suite.benchmark("existencial") {
        var total = 0.0
        for f in datos.figuras { total += f.area }
        sumidero(total)
    }
}

Benchmark.main([suite])
