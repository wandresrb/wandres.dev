Buffer(Buffer&& otro) noexcept
    : datos_(std::exchange(otro.datos_, nullptr)),
      n_(std::exchange(otro.n_, 0)) {}
