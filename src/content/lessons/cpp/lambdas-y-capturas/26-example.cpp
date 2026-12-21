int (*f)(int) = [](int x) { return x + 1; };
auto g = [](int x) static { return x * 2; };
