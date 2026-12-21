// color_vertex.glsl.js, la parte que importa
#ifdef USE_INSTANCING_COLOR
  vColor.rgb *= instanceColor.rgb;
#endif
