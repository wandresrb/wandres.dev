import type { ShikiTransformer, ThemeRegistration } from "shiki";

export declare const codeTheme: ThemeRegistration;
export declare function languageLabel(lang: string): string;
export declare function tokenClasses(): ShikiTransformer;
export declare function codeBlockTransformer(): ShikiTransformer;
export declare function codeTransformers(): ShikiTransformer[];
