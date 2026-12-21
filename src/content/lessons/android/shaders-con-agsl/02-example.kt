private const val FUENTE = """
uniform float2 uSize;
uniform float uTime;
layout(color) uniform half4 uColor;

half4 main(float2 coord) {
    float2 uv = coord / uSize;
    float onda = 0.5 + 0.5 * sin(uv.x * 12.0 + uTime * 2.0);
    float halo = smoothstep(0.9, 0.2, distance(uv, float2(0.5, 0.5)));
    return half4(uColor.rgb * onda * halo, uColor.a * halo);
}
"""
