use std::mem::size_of;

// size_of::<SoloEsteHilo>() == size_of::<u64>() == 8
// PhantomData<Rc<()>> ocupa 0 bytes: solo altera los auto-traits.
