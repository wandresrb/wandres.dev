struct Crudo {
    ptr: *mut u8, // este campo hace que Crudo sea !Send automaticamente
}
