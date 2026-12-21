location = /index.html {
    add_header Link "</css/critico.css>; rel=preload; as=style" always;
    add_header Link "</fuentes/inter-var.woff2>; rel=preload; as=font; type=font/woff2; crossorigin" always;
}
