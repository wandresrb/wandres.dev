// El comando es una función normal. Se puede llamar desde Rust.
let r = resumir_carpeta("/tmp".into()).await?;

// Y se puede probar sin ventana, sin webview y sin bucle de eventos.
#[cfg(test)]
mod tests {
    #[tokio::test]
    async fn resume_una_carpeta_vacia() {
        let r = super::resumir_carpeta(dir_temporal()).await.unwrap();
        assert_eq!(r.ficheros, 0);
    }
}
