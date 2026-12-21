// SPDX-License-Identifier: GPL-2.0
use kernel::{
    c_str,
    fs::File,
    ioctl::{_IOC_SIZE, _IOR, _IOW},
    miscdevice::{MiscDevice, MiscDeviceOptions, MiscDeviceRegistration},
    new_mutex,
    prelude::*,
    sync::Mutex,
    uaccess::{UserSlice, UserSliceReader, UserSliceWriter},
};

module! {
    type: ModuloMisc,
    name: "rust_misc_device",
    author: "William",
    description: "Un misc device de ejemplo en Rust",
    license: "GPL",
}

struct ModuloMisc {
    _reg: Pin<KBox<MiscDeviceRegistration<Dispositivo>>>,
}

impl kernel::Module for ModuloMisc {
    fn init(_module: &'static ThisModule) -> Result<Self> {
        let opciones = MiscDeviceOptions {
            name: c_str!("rust-misc-device"),
        };
        Ok(Self {
            _reg: KBox::pin_init(
                MiscDeviceRegistration::register(opciones),
                GFP_KERNEL,
            )?,
        })
    }
}
