uart0: serial@50000000 {
	compatible = "acme,uart-9100";
	reg = <0x50000000 0x1000>;
	interrupts = <0 42 4>;
	clocks = <&clk_uart>;
	reset-gpios = <&gpio1 5 GPIO_ACTIVE_LOW>;
	acme,fifo-depth = <64>;
	acme,mode = "rs485";
};
