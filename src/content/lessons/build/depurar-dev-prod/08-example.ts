// Decodificar una posicion minificada usando el source map del build
import { SourceMapConsumer } from "source-map";
const consumer = await new SourceMapConsumer(mapaDelBuild);
const original = consumer.originalPositionFor({ line: 1, column: 84213 });
// original.source y original.line apuntan a tu codigo real
