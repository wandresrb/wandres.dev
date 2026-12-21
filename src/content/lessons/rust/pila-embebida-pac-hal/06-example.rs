use embedded_hal::i2c::I2c;

pub struct Termometro<I2C> {
    i2c: I2C,
    dir: u8,
}

impl<I2C: I2c> Termometro<I2C> {
    pub fn new(i2c: I2C, dir: u8) -> Self {
        Self { i2c, dir }
    }

    pub fn leer_celsius(&mut self) -> Result<i16, I2C::Error> {
        let mut buf = [0u8; 2];
        self.i2c.write_read(self.dir, &[0x00], &mut buf)?; // registro 0x00
        Ok(i16::from_be_bytes(buf) >> 4)
    }
}
