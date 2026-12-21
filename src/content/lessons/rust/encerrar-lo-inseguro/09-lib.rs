pub struct VecMinimo<T> {
    ptr: *mut T,
    cap: usize,
    len: usize,
}
