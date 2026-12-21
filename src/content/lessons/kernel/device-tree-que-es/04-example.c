clk_uart: clock@40000000 {
	compatible = "fixed-clock";
	#clock-cells = <0>;               /* al referenciarme no hace falta indice */
	clock-frequency = <24000000>;
};

intc: interrupt-controller@48000000 {
	compatible = "acme,intc";
	interrupt-controller;
	#interrupt-cells = <3>;           /* cada interrupts lleva 3 celdas */
	reg = <0x48000000 0x1000>;
};

uart0: serial@50000000 {
	compatible = "acme,uart-9100";
	reg = <0x50000000 0x1000>;
	interrupt-parent = <&intc>;       /* de quien cuelga mi interrupcion */
	interrupts = <0 42 4>;
	clocks = <&clk_uart>;             /* mi reloj, por phandle */
};
