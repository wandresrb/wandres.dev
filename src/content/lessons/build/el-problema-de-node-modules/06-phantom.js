// package.json declara solo "express"; nunca declaraste "debug".
// Pero express arrastra debug y npm lo iza al tope de node_modules:
import debug from "debug";   // compila y funciona... hoy
