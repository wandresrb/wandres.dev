fn probe(pdev: &mut PlatformDevice) -> Result {
    let e = KBox::new(Estado::vacio(), GFP_KERNEL)?;  // 1.o creado
    let regs = Registros::new(base, len)?;            // si falla, e se libera
    let irq = Irq::pedir(pdev)?;                       // si falla, regs y e

    guardar(pdev, e, regs, irq);
    Ok(())
}   // al salir por Ok o por ?, se destruyen irq, luego regs, luego e
