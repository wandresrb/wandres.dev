pub mod formato {
    mod sello {
        pub trait Sellado {}        // privado: nadie de fuera puede nombrarlo
    }

    pub trait Formato: sello::Sellado {   // solo quien implemente Sellado puede implementar Formato
        fn extension(&self) -> &str;
    }

    pub struct Json;
    pub struct Toml;

    impl sello::Sellado for Json {}       // el sello se cierra aqui dentro
    impl sello::Sellado for Toml {}

    impl Formato for Json { fn extension(&self) -> &str { "json" } }
    impl Formato for Toml { fn extension(&self) -> &str { "toml" } }
}
