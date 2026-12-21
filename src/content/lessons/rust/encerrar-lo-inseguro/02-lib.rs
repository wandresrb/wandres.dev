pub fn largo(s: &CStr) -> usize {
    unsafe { strlen(s.as_ptr()) }
}
