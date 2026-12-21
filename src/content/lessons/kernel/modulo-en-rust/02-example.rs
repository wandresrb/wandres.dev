// SPDX-License-Identifier: GPL-2.0
//! Un modulo minimo del kernel en Rust.
use kernel::prelude::*;

module! {
    type: ModuloMinimo,
    name: "modulo_minimo",
    author: "William",
    description: "Mi primer modulo del kernel en Rust",
    license: "GPL",
}
