/* nodo del dispositivo en el device tree */
mybutton {
        compatible = "myvendor,mybutton";
        trigger-gpios = <&gpio0 17 GPIO_ACTIVE_LOW>;   /* linea 17, activa a 0 V */
};
