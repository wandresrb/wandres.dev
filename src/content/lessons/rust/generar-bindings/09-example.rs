let bindings = bindgen::Builder::default()
    .header("wrapper.h")
    .allowlist_function("foo_.*")   // solo lo que empieza por foo_
    .allowlist_type("Foo.*")
    .newtype_enum("FooStatus")      // enum C como newtype con constantes
    .derive_default(true)           // deriva Default donde sea posible
    .generate()
    .unwrap();
