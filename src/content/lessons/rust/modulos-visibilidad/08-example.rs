mod app {
    pub fn version() -> u32 { 2 }
    mod interno {
        pub fn describe() -> u32 {
            super::version()       // sube al módulo padre 'app'
        }
    }
}
