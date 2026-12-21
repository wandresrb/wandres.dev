uart0: serial@50000000 {
	compatible = "acme,uart-9000", "acme,uart-generic";
	reg = <0x50000000 0x1000>;
	interrupts = <0 42 4>;
};
