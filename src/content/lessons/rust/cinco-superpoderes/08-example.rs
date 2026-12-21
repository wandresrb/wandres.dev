struct MiPuntero(*mut u8);

// Afirmo que mover MiPuntero entre hilos es seguro. El compilador no lo sabe.
unsafe impl Send for MiPuntero {}
