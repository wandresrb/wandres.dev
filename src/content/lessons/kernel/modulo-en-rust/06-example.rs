impl Drop for ModuloMinimo {
    fn drop(&mut self) {
        pr_info!("modulo_minimo: numeros = {:?}\n", self.numeros);
        pr_info!("modulo_minimo: descargado\n");
    }
}
