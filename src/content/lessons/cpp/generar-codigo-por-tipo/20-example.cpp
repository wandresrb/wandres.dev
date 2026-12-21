template <typename C>
void primero(C& c) {
    typename C::value_type x = c[0];    // sin typename: error
}
