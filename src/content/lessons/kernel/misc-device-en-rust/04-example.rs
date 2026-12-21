#[pin_data]
struct Dispositivo {
    #[pin]
    interno: Mutex<Estado>,
}

struct Estado {
    valor: i32,
}

#[vtable]
impl MiscDevice for Dispositivo {
    type Ptr = Pin<KBox<Self>>;

    fn open(_file: &File, _misc: &MiscDeviceRegistration<Self>) -> Result<Pin<KBox<Self>>> {
        KBox::pin_init(
            pin_init!(Dispositivo {
                interno <- new_mutex!(Estado { valor: 0 }),
            }),
            GFP_KERNEL,
        )
    }

    fn release(_dispositivo: Pin<KBox<Self>>, _file: &File) {
        pr_info!("rust-misc-device: cerrado\n");
    }

    fn ioctl(me: Pin<&Dispositivo>, _file: &File, cmd: u32, arg: usize) -> Result<isize> {
        let tam = _IOC_SIZE(cmd);
        match cmd {
            FIJAR_VALOR => {
                let mut lector = UserSlice::new(arg, tam).reader();
                let nuevo = lector.read::<i32>()?;   // copia comprobada desde userspace
                me.interno.lock().valor = nuevo;
            }
            LEER_VALOR => {
                let valor = me.interno.lock().valor;  // el guard se suelta al final
                let mut escritor = UserSlice::new(arg, tam).writer();
                escritor.write::<i32>(&valor)?;       // copia comprobada hacia userspace
            }
            _ => return Err(ENOTTY),
        }
        Ok(0)
    }
}
