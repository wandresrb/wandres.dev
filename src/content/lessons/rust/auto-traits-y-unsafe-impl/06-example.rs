use std::marker::PhantomData;
use std::rc::Rc;

struct SoloEsteHilo {
    dato: u64,
    _marca: PhantomData<Rc<()>>, // hereda el !Send + !Sync de Rc
}
