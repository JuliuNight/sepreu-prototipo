# SePreU · Campus preuniversitario
Prototipo frontend local para presentar la preparación de postulantes a la UNSCH. Incluye la portada institucional, el aula del estudiante y el centro de administración.

## Abrir el prototipo
1. Extrae todo el ZIP en una carpeta.
2. En Windows con Python 3, haz doble clic en `Abrir_en_Windows.cmd`. Se abrirá el navegador. Mantén la ventana de comandos abierta durante la demostración.
3. En Windows, macOS o Linux también puedes abrir una terminal dentro de la carpeta que contiene `index.html` y ejecutar:

   ```bash
   python -m http.server 8765 --bind 127.0.0.1
   ```

   Si tu instalación usa el comando `python3`, sustitúyelo por `python3 -m http.server 8765 --bind 127.0.0.1`. Abre **http://127.0.0.1:8765/**. VS Code con Live Server también sirve la carpeta.
4. Utiliza una dirección y un navegador constantes durante la presentación. Los datos de una dirección o puerto se guardan por separado. Ctrl+C detiene el servidor. Los archivos de la aplicación funcionan sin internet.

## Presentación en cinco minutos
- Desde la portada abre **Explorar el aula** o **Aula de demostración** en el pie. El perfil precargado de Valeria, alias **Killa**, tiene Plan Integral y un resultado oficial de la semana 4. Se puede entrar sin contraseña.
- En **Cursos → Álgebra → Potenciación**, responde mal una comprobación de prerrequisitos. Completa el refuerzo y vuelve al tema en el punto donde lo dejaste.
- En **Simulacros**, recupera una semana anterior y consulta los resultados. Un segundo intento de la misma semana queda como práctica. Los intentos pendientes de revisión entran al ranking tras validarse.
- En **Práctica personalizada**, selecciona el contenido del banco. La duración inicial se obtiene redondeando hacia arriba la suma de 2,4 minutos por pregunta de cálculo y 1,2 por conceptual. En **Exámenes históricos**, prueba los modos estudio y examen.
- En **Administración demo → Presupuesto de premios**, cambia los supuestos de ingresos, egresos y costo por inscripción. En **Concursos** puedes consultar clasificados. En **Becas y convenios** se presenta un ejemplo ficticio para San Juan Bautista.
- Para enseñar la experiencia inicial, usa **Crear cuenta** desde la portada. Las cuentas nuevas empiezan en Gratuito. Los cambios de plan son simulaciones y se efectúan en **Mi suscripción**.

## Alcance
| Área | Qué se puede probar |
|---|---|
| Cuenta | Registro por etapas, acceso y recuperación locales, perfil, carrera, ciclo, alias, avatar, privacidad y preferencias. |
| Aprendizaje | 17 cursos más Actualidad. Tres temas de muestra por curso, 18 lecciones principales y 36 repasos. Diagnóstico por prerrequisitos, refuerzo, retorno a la actividad y resultados. |
| Evaluaciones | Banco de 30 preguntas originales de demostración, cinco semanas (incluida una futura), variantes de recuperación, prácticas filtradas, tres archivos históricos de muestra y un concurso final independiente. |
| Seguimiento | Puntajes, posición por carrera, progreso por curso, errores, favoritos, objetivos, repasos, historial, logros y estado de postulación. |
| Accesos de estudiante | Gratuito S/ 0, Básico S/ 10, Premium S/ 15 e Integral S/ 20 mensuales. Los planes de pago comparten las reglas competitivas. |
| Administración | Edición de registros académicos, banco, simulacros, revisión de intentos e incidencias, ranking, roles, auditoría, suscripciones, egresos, aportes, reembolsos, proyecciones y convocatorias. |
| Modo Tutor | Retirado de la interfaz actual; pendiente de evaluación para una fase futura. |

## Datos y límites de la demostración
Se utiliza el logo proporcionado previamente por SePreU y una nueva ilustración del ajolote con lentes, optimizada en WebP con transparencia. Los seis patrocinadores son perfiles ficticios, identificados como ejemplos, y no se publican montos de aportes. Las escuelas, prioridades de estudio, importes del fondo y participantes son ejemplos. Los registros de exámenes históricos ilustran el funcionamiento del archivo. Una publicación institucional requerirá cargar los exámenes auténticos, incorporar videos reales y validar el contenido contra el prospecto vigente.

Las operaciones se conservan en localStorage en el navegador. La sesión activa utiliza sessionStorage. Prueba el registro con datos ficticios. DNI, Google, recuperación, pagos, convenios, mensajería y permisos están simulados. El sistema de producción requerirá backend, autenticación, control de permisos en el servidor, copias de respaldo y validación de documentos y pagos. La comunidad Integral muestra el acceso a materiales. Las becas y premios mostrados son ejercicios de planificación.

## Archivos
- `index.html` contiene la portada.
- `pages/` contiene las entradas de registro, acceso, aula y administración.
- `css/`, `js/` y `data/` contienen los estilos, lógica y catálogos editables.
- `assets/` contiene el logo y el ajolote.
- `screenshots-version-anterior/` conserva las capturas históricas de la versión recibida; no representa la nueva apariencia.
- `VERIFICACION.md` describe las pruebas realizadas y sus límites.

## Actualización visual de noviembre de 2026
- Azul marino `#032757`, turquesa `#00819C`, dorado secundario y superficies azul claro. Se conserva el logo original.
- Nueva mascota transparente en la portada, registro y acceso.
- Patrocinadores: seis ejemplos editables en `index.html`. Sustituir los perfiles ficticios por información autorizada antes de publicar. No se requiere ni se muestra un importe.
- Tarjetas de planes y patrocinadores con elevación al pasar el puntero, efecto de proximidad, transiciones de botones y respeto a la preferencia de movimiento reducido.
- Se conserva la estructura, precios, lógica de cursos y datos del ZIP recibido. No se agregó gestión administrativa de patrocinadores ni backend.

## Edición 3: experiencia de campus
La interfaz de estudiante y administración usa ahora un tema claro de marca y navegación lateral con desplazamiento independiente. El perfil incorpora ocho avatares, actividad semanal, racha y métricas calculadas con los registros locales. Las expresiones de las muestras se presentan con MathML nativo. El modo tutor queda excluido de esta fase. Los seis patrocinadores son ficticios, con retratos ilustrados; reemplaza los nombres, imágenes y textos cuando tengas autorización de las personas reales. Consulta `VERIFICACION.md` para conocer el alcance de las pruebas.
