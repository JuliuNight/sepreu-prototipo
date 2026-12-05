# Verificación · SePreU Campus, edición 3

## Cambios
- Landing: seis retratos ilustrados originales de perfiles ficticios, sin montos ni atribución real.
- Estudiante y administrador: sistema visual claro, paleta de marca, tipografía de peso moderado, elevación y transiciones de tarjetas, navegación con scroll independiente y persistencia de su posición.
- Catálogo: 18 ilustraciones SVG locales. Perfil: ocho avatares configurables, racha actual/récord, calendario de siete días, temas, precisión de evaluaciones, minutos, intentos y meta semanal.
- MathML nativo: fracciones numéricas y algebraicas de las muestras, exponentes fraccionarios; conserva la moneda S/. No es un conversor general de LaTeX ni de todas las expresiones posibles.
- Modo Tutor retirado de la navegación, rutas, interfaz y selección de roles; queda fuera del alcance de esta versión.

## Comprobaciones realizadas
- Sintaxis JavaScript con Node; integridad ZIP y referencias de recursos locales.
- Chromium mediante carga de los documentos, CSS y scripts en una página de prueba (la navegación directa a archivos/localhost está restringida en este entorno). Almacenamiento simulado para la prueba.
- Estudiante: pantalla de inicio, navegación a configuración, perfil, selección y guardado de avatar, diagnóstico de Álgebra hasta la pregunta de fracciones; se verificaron los elementos MathML y el cálculo de racha con actividad registrada.
- Barra estudiante: escritorio 257 → 257 px; móvil 331 → 331 px tras cerrar y reabrir al cambiar de sección. Móvil 390 px sin desbordamiento horizontal en inicio.
- Administración: carga del panel, navegación a configuración, retorno al panel; sin errores JavaScript detectados en las pantallas probadas.
- Landing: seis retratos presentes, carga de la interfaz sin errores de JavaScript detectados.

## Límites
El prototipo continúa usando datos de demostración y almacenamiento local; no hay servidor, sincronización entre dispositivos ni auditoría exhaustiva de cada módulo. Las rachas se calculan a partir de actividad académica local guardada (los registros anteriores al cambio pueden contener solo su última fecha por tema). La apertura directa del proyecto en un navegador del usuario y el funcionamiento integral de todos los módulos quedan por comprobar en su entorno. Se recomienda abrir con el script Windows o Live Server.
