fn ultimo(v: &[i32]) -> i32 {
    assert!(!v.is_empty());
    unsafe { *v.as_ptr().add(v.len() - 1) }
}
