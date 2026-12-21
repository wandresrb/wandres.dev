// Un driver de GPU nuevo de 2026 se declara en Rust, sobre las
// abstracciones DRM del crate kernel: probe y remove en terreno seguro.
use kernel::{drm, prelude::*};

impl drm::Driver for MiGpu {
    fn probe(dev: &drm::Device<Self>) -> Result {
        pr_info!("GPU nueva inicializada sin una linea de unsafe en el driver\n");
        Ok(())
    }
}
