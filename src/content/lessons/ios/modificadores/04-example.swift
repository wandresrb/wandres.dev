// Padding y LUEGO fondo → el fondo incluye el padding
Text("A").padding().background(.blue)

// Fondo y LUEGO padding → el fondo va pegado al texto, el padding queda fuera
Text("B").background(.blue).padding()
