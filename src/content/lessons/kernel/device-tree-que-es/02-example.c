/dts-v1/;

/ {
	compatible = "acme,board-evk", "acme,soc-8";
	#address-cells = <1>;
	#size-cells = <1>;

	soc {
		compatible = "simple-bus";
		#address-cells = <1>;
		#size-cells = <1>;
		ranges;

		uart0: serial@50000000 {
			compatible = "acme,uart-9000";
			reg = <0x50000000 0x1000>;
			interrupts = <0 42 4>;
			clocks = <&clk_uart>;
			status = "okay";
		};
	};
};
