// SPDX-License-Identifier: GPL-2.0
use kernel::prelude::*;

module! {
    type: RustMinimo,
    name: "rust_minimo",
    author: "Autoria del driver",
    description: "Un modulo minimo en Rust",
    license: "GPL",
}

struct RustMinimo;

impl kernel::Module for RustMinimo {
    fn init(_module: &'static ThisModule) -> Result<Self> {
        pr_info!("Hola desde Rust\n");
        Ok(RustMinimo)
    }
}
