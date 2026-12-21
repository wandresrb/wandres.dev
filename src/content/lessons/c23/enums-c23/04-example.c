#include <stdint.h>

enum Color : uint8_t { ROJO, VERDE, AZUL };          /* 1 byte, garantizado */
enum Opcode : uint16_t { NOP = 0x0000, LOAD = 0x0100 };
enum Mascara : uint32_t { TODO = 0xFFFFFFFFu };      /* ya cabe: no es int */
