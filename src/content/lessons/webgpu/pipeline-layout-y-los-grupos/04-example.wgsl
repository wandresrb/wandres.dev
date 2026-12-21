@group(0) @binding(0) var<uniform> frame    : DatosFrame;
@group(1) @binding(0) var<uniform> material : DatosMaterial;
@group(1) @binding(1) var          albedo   : texture_2d<f32>;
@group(2) @binding(0) var<uniform> objeto   : DatosObjeto;
