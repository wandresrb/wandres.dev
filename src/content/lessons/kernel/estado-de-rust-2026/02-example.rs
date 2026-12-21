// Esqueleto del primer driver de hardware real: un PHY Ethernet.
// La macro del subsistema genera el registro; la logica es segura.
kernel::module_phy_driver! {
    drivers: [PhyRTL8211F],
    device_table: [
        DeviceId::new_with_driver::<PhyRTL8211F>(),
    ],
}

impl Driver for PhyRTL8211F {
    fn read_status(dev: &mut phy::Device) -> Result<u16> {
        dev.genphy_read_status()      // envoltura segura sobre la API C
    }
}
