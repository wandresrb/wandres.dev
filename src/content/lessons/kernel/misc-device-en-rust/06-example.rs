// definidos con los ayudantes de kernel::ioctl, como el _IOR/_IOW de C
const FIJAR_VALOR: u32 = _IOW::<i32>('|' as u32, 0x80);
const LEER_VALOR: u32 = _IOR::<i32>('|' as u32, 0x81);
