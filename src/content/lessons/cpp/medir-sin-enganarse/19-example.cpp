static void BM_Suma(benchmark::State& state) {
    std::vector<int> v(state.range(0), 1);
    for (auto _ : state) {
        std::int64_t s = 0;
        for (int x : v) s += x;
        benchmark::DoNotOptimize(s);
    }
}
BENCHMARK(BM_Suma)->Arg(1'000'000);
