alignas(Traza) std::byte memoria[sizeof(Traza)];

Traza* t = std::construct_at(reinterpret_cast<Traza*>(memoria), 6);
std::println("{}", t->id);
std::destroy_at(t);
