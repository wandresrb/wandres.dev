int cuenta = 0;
{
    std::jthread a([&] { for (int i = 0; i < 1'000'000; ++i) ++cuenta; });
    std::jthread b([&] { for (int i = 0; i < 1'000'000; ++i) ++cuenta; });
}
std::println("{}", cuenta);
