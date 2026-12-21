struct ModuloMinimo {
    numeros: KVec<i32>,
}

impl kernel::Module for ModuloMinimo {
    fn init(_module: &'static ThisModule) -> Result<Self> {
        pr_info!("modulo_minimo: cargado\n");

        let mut numeros = KVec::new();
        numeros.push(72, GFP_KERNEL)?;
        numeros.push(108, GFP_KERNEL)?;

        Ok(ModuloMinimo { numeros })
    }
}
