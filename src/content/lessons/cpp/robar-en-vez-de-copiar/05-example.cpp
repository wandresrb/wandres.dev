Buffer(Buffer&& otro) noexcept                 // constructor de movimiento
    : datos_(otro.datos_), n_(otro.n_) {
    otro.datos_ = nullptr;
    otro.n_ = 0;
}
