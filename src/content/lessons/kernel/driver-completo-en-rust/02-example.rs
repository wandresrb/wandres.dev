// SPDX-License-Identifier: GPL-2.0
//! Un platform driver de ejemplo en Rust.
use kernel::{c_str, device::Core, of, platform, prelude::*, types::ARef};

// El estado del dispositivo: un objeto cuyo dueno es el core del kernel.
struct DriverEjemplo {
    pdev: ARef<platform::Device>,
}

// Dato asociado a cada entrada de la tabla de compatibles.
struct Info(u32);

// La tabla de Open Firmware: de que nodos del device tree se hace cargo
// este driver. Es el of_match_table del nivel 29.4, ahora tipado.
kernel::of_device_table!(
    OF_TABLE,
    MODULE_OF_TABLE,
    <DriverEjemplo as platform::Driver>::IdInfo,
    [(of::DeviceId::new(c_str!("acme,rust-device")), Info(42))]
);

impl platform::Driver for DriverEjemplo {
    type IdInfo = Info;
    const OF_ID_TABLE: Option<of::IdTable<Self::IdInfo>> = Some(&OF_TABLE);

    // probe: se invoca UNA vez por cada dispositivo que casa con la tabla.
    // Devuelve el estado ya construido; el core lo adopta y lo mantiene vivo.
    fn probe(
        pdev: &platform::Device<Core>,
        info: Option<&Self::IdInfo>,
    ) -> Result<Pin<KBox<Self>>> {
        dev_info!(pdev.as_ref(), "probe del driver Rust\n");

        if let Some(info) = info {
            dev_info!(pdev.as_ref(), "casado con info = {}\n", info.0);
        }

        // Aqui reclamarias registros, IRQ o relojes: cada recurso seria un
        // objeto guard cuyo Drop lo libera. Un fallo con ? deshace lo hecho.
        let datos = KBox::new(Self { pdev: pdev.into() }, GFP_KERNEL)?;

        Ok(datos.into())
    }
}

// Drop: el equivalente de remove. Corre cuando el dispositivo se desliga,
// por rmmod o por unbind. No hay que registrarlo: el core destruye el
// objeto que probe devolvio, y destruirlo ejecuta este Drop.
impl Drop for DriverEjemplo {
    fn drop(&mut self) {
        dev_info!(self.pdev.as_ref(), "remove del driver Rust\n");
    }
}

// Genera el module_init y el module_exit que registran y retiran el driver,
// como el module_platform_driver del nivel 29.
kernel::module_platform_driver! {
    type: DriverEjemplo,
    name: "driver_ejemplo",
    author: "William",
    description: "Platform driver de ejemplo en Rust",
    license: "GPL v2",
}
