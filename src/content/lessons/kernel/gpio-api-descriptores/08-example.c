/* fragmento del device tree que describe la conexion fisica */
status-led {
        compatible = "myvendor,status-led";
        status-gpios = <&gpio1 7 GPIO_ACTIVE_LOW>;   /* linea 7 del gpio1, activa a 0 V */
};
