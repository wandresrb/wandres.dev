# Nombres de campo estables para una biblioteca que serializa por reflexion
-keepclassmembers class com.ejemplo.app.red.dto.** {
    <fields>;
}

# Metodos invocados desde codigo nativo: enlace invisible para el analisis
-keepclasseswithmembernames class * {
    native <methods>;
}

# Atributos necesarios para genericos y anotaciones en tiempo de ejecucion
-keepattributes Signature, InnerClasses, EnclosingMethod
-keepattributes RuntimeVisibleAnnotations, AnnotationDefault

# Antipatron: anula el beneficio completo para todo el paquete
# -keep class com.ejemplo.app.** { *; }
