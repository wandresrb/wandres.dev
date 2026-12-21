switch (comando) {
    case 'a':
        hacer_a();
        break;              // sin esto, caería a 'b'
    case 'b':
    case 'c':               // fallthrough intencional: b y c hacen lo mismo
        hacer_bc();
        break;
    case 'd':
        preparar();
        [[fallthrough]];    // C23: dice "el fallthrough es a propósito"
    case 'e':
        hacer_e();
        break;
    default:
        error();
}
